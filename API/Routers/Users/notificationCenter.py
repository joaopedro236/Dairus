import asyncio
import json
import logging
import os

from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from redis.asyncio import Redis
from redis.exceptions import RedisError
from Database.Conn.users import connect_database, poolUser
from Database.Conn.release_database import release_database

router = APIRouter()
active_connections: dict[str, WebSocket] = {}
logger = logging.getLogger(__name__)
redis_url = os.getenv("REDIS_URL")
shared_redis = (
    Redis.from_url(
        redis_url,
        decode_responses=True,
        socket_connect_timeout=2,
    )
    if redis_url
    else None
)


def _notification_channel(user_id: str) -> str:
    return f"dairus:notifications:{user_id}"


@router.websocket("/notificationCenter/{user_id}")
async def notificationCenter(websocket: WebSocket, user_id: str):
    await websocket.accept()
    user_key = str(user_id)
    active_connections[user_key] = websocket
    conn = None
    cursor = None
    pubsub = None
    redis_pubsub_ready = False
    listener_task = None
    receive_task = None
    try:
        if shared_redis:
            try:
                await shared_redis.ping()
                pubsub = shared_redis.pubsub()
                await pubsub.subscribe(_notification_channel(user_key))
                redis_pubsub_ready = True
            except RedisError:
                logger.warning(
                    "Redis unavailable; using local notifications for user %s",
                    user_key,
                    exc_info=True,
                )

        conn, cursor = connect_database()
        cursor.execute(
            "SELECT notification FROM users WHERE id = %s;", (user_id,)
        )
        row = cursor.fetchone()
        history = row[0] if row and row[0] else []
        await websocket.send_json({"type": "history", "data": history})

        if redis_pubsub_ready:
            async def send_new_notifications():
                async for event in pubsub.listen():
                    if event.get("type") == "message":
                        await websocket.send_json({
                            "type": "new",
                            "data": event["data"],
                        })

            async def wait_for_disconnect():
                while True:
                    await websocket.receive_text()

            listener_task = asyncio.create_task(send_new_notifications())
            receive_task = asyncio.create_task(wait_for_disconnect())
            done, pending = await asyncio.wait(
                [listener_task, receive_task],
                return_when=asyncio.FIRST_COMPLETED,
            )
            for task in done:
                task.result()
            for task in pending:
                task.cancel()
            await asyncio.gather(*pending, return_exceptions=True)
        else:
            while True:
                await websocket.receive_text()
    except WebSocketDisconnect:
        pass
    except RedisError:
        logger.exception("Could not run notification stream for user %s", user_key)
        await websocket.close(code=1011)
    finally:
        for task in (listener_task, receive_task):
            if task and not task.done():
                task.cancel()
        if listener_task or receive_task:
            await asyncio.gather(
                *(task for task in (listener_task, receive_task) if task),
                return_exceptions=True,
            )
        if pubsub:
            await pubsub.aclose()
        if active_connections.get(user_key) is websocket:
            active_connections.pop(user_key, None)
        release_database(conn, cursor, poolUser)


async def notify_user(user_id, text: str):
    conn = None
    cursor = None
    try:
        conn, cursor = connect_database()
        cursor.execute(
            """UPDATE users
                SET notification = array_append(
                    COALESCE(notification, '{}'),
                    %s
                )
                WHERE id = %s;
            """,
            (text, user_id)
        )
        if cursor.rowcount == 0:
            conn.rollback()
            raise LookupError(f"User {user_id} not found for notification")
        conn.commit()
    finally:
        release_database(conn, cursor,poolUser      )

    if shared_redis:
        try:
            await shared_redis.publish(_notification_channel(str(user_id)), text)
            return
        except RedisError:
            logger.warning(
                "Redis unavailable; using local notification for user %s",
                user_id,
                exc_info=True,
            )

    websocket = active_connections.get(str(user_id))
    if websocket:
        await websocket.send_json({"type": "new", "data": text})