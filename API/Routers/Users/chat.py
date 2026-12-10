import logging

from fastapi import APIRouter, WebSocket, WebSocketDisconnect

from Database.Conn.chat import connect_database, poolChat
from Database.Conn.release_database import release_database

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
            message = (await websocket.receive_text()).strip()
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
