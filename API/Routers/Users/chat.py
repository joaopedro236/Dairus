import asyncio
import json
import logging

from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from Services.date import date
from Database.Conn.chat import connect_database, poolChat
from Database.Conn.release_database import release_database
from Services.notification import notification
from Routers.Users.notificationCenter import notify_user
router = APIRouter()
connections = {}
logger = logging.getLogger(__name__)


def _serialize_message(row):
    return {
        "id": row[0],
        "user": str(row[1]),
        "name": row[2],
        "image": row[3] or "",
        "message": row[4],
        "created_at": row[5].isoformat(),
    }


def _load_messages(room_id):
    conn = None
    cursor = None
    try:
        conn, cursor = connect_database()
        cursor.execute(
            """
            SELECT id, sender_id, sender_name, sender_image, message, created_at
            FROM chat_messages
            WHERE room_id = %s
            ORDER BY id ASC
            """,
            (room_id,),
        )
        return [_serialize_message(row) for row in cursor.fetchall()]
    except Exception:
        if conn:
            conn.rollback()
        raise
    finally:
        release_database(conn, cursor, poolChat)


def _save_message(room_id, sender_id, recipient_id, name, image, message):
    conn = None
    cursor = None
    try:
        conn, cursor = connect_database()
        cursor.execute(
            """
            INSERT INTO chat_messages (
                room_id, sender_id, sender_name, sender_image,
                recipient_id, message, created_at
            )
            VALUES (%s, %s, %s, %s, %s, %s, NOW())
            RETURNING id, sender_id, sender_name, sender_image, message, created_at
            """,
            (room_id, sender_id, name, image, recipient_id, message),
        )
        saved_message = _serialize_message(cursor.fetchone())
        conn.commit()
        return saved_message
    except Exception:
        if conn:
            conn.rollback()
        raise
    finally:
        release_database(conn, cursor, poolChat)


def _delete_message(room_id, sender_id, message_id):
    conn = None
    cursor = None
    try:
        conn, cursor = connect_database()
        cursor.execute(
            """
            DELETE FROM chat_messages
            WHERE id = %s AND room_id = %s AND sender_id = %s
            RETURNING id
            """,
            (message_id, room_id, sender_id),
        )
        deleted = cursor.fetchone()
        conn.commit()
        return deleted[0] if deleted else None
    except Exception:
        if conn:
            conn.rollback()
        raise
    finally:
        release_database(conn, cursor, poolChat)


@router.websocket("/chat/{room_id}/{user_id}")
async def chat(
    websocket: WebSocket,
    room_id: str,
    user_id: str,
    user_name: str = "Pessoa",
    user_image: str = "",
):
    await websocket.accept()

    try:
        message_history = _load_messages(room_id)
    except Exception:
        logger.exception("Could not load chat history for room %s", room_id)
        await websocket.send_json({
            "type": "error",
            "message": "Não foi possível carregar o histórico da conversa.",
        })  
        await websocket.close(code=1011)
        return

    if room_id not in connections:
        connections[room_id] = {}
    connections[room_id][user_id] = {
        "websocket": websocket,
        "name": user_name,
        "image": user_image,
    }
    try:
        await websocket.send_json({
            "type": "history",
            "messages": message_history,
        })

        other_connections = [
            connection
            for connected_user_id, connection in connections[room_id].items()
            if connected_user_id != user_id
        ]
        await websocket.send_json({
            "type": "presence",
            "status": "connected" if other_connections else "waiting",
        })
        for connection in other_connections:
            await connection["websocket"].send_json({"type": "presence", "status": "connected"})

        while True:
            raw_message = await websocket.receive_text()
            
            try:
                command = json.loads(raw_message)
            except json.JSONDecodeError:
                command = None

            if isinstance(command, dict) and command.get("type") == "delete":
                raw_message_id = command.get("id")
                if isinstance(raw_message_id, bool) or not isinstance(raw_message_id, (int, str)):
                    await websocket.send_json({
                        "type": "error",
                        "message": "ID de mensagem inválido.",
                    })
                    continue
                try:
                    message_id = int(raw_message_id)
                except (TypeError, ValueError):
                    await websocket.send_json({
                        "type": "error",
                        "message": "ID de mensagem inválido.",
                    })
                    continue

                try:
                    deleted_id = _delete_message(room_id, user_id, message_id)
                except Exception:
                    logger.exception("Could not delete chat message for room %s", room_id)
                    await websocket.send_json({
                        "type": "error",
                        "message": "Não foi possível excluir a mensagem.",
                    })
                    continue

                if deleted_id is None:
                    await websocket.send_json({
                        "type": "error",
                        "message": "A mensagem não existe ou não pertence a você.",
                    })
                    continue

                for connection in list(connections[room_id].values()):
                    await connection["websocket"].send_json({
                        "type": "deleted",
                        "id": deleted_id,
                    })
                continue

            message = raw_message.strip()
            if not message:
                continue

            recipient_id = next(
                (participant for participant in room_id.split("_") if participant != user_id),
                "",
            )
            try:
                saved_message = _save_message(
                    room_id,
                    user_id,
                    recipient_id,
                    user_name,
                    user_image,
                    message,
                )
            except Exception:
                logger.exception("Could not save chat message for room %s", room_id)
                await websocket.send_json({
                    "type": "error",
                    "message": "Não foi possível salvar sua mensagem. Tente novamente.",
                })
                continue

            if recipient_id:
                try:
                    dateNow = date()
                    await notify_user(
                        recipient_id,
                        f"(Nova mensagem de {user_name}) Você recebeu uma nova mensagem ! {dateNow}",
                    )
                except Exception:
                    logger.exception(
                        "Could not send in-app chat notification to user %s",
                        recipient_id,
                    )

            if recipient_id and recipient_id not in connections[room_id]:
                notification_result = await asyncio.to_thread(
                    notification,
                    f"Nova mensagem de {user_name}",
                    recipient_id,
                )
                if not notification_result.get("Status"):
                    logger.warning(
                        "Could not send chat push notification to user %s: %s",
                        recipient_id,
                        notification_result.get("Error"),
                    )

            for uid, connection in list(connections[room_id].items()):
                if uid in (user_id, recipient_id):
                    await connection["websocket"].send_json({
                        "type": "message",
                        **saved_message,
                    })

    except WebSocketDisconnect:
        room = connections.get(room_id, {})
        if room.get(user_id, {}).get("websocket") is websocket:
            room.pop(user_id, None)
            for connection in room.values():
                await connection["websocket"].send_json({"type": "presence", "status": "waiting"})
        if not room:
            connections.pop(room_id, None)
