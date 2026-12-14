from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from Database.Conn.users import connect_database, poolUser
from Database.Conn.release_database import release_database

router = APIRouter()
active_connections: dict[str, WebSocket] = {}


@router.websocket("/notificationCenter/{user_id}")
async def notificationCenter(websocket: WebSocket, user_id: str):
    await websocket.accept()
    active_connections[str(user_id)] = websocket
    conn = None
    cursor = None
    try:
        conn, cursor = connect_database()
        cursor.execute(
            "SELECT notification FROM users WHERE id = %s;", (user_id,)
        )
        row = cursor.fetchone()
        history = row[0] if row and row[0] else []
        await websocket.send_json({"type": "history", "data": history})
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        active_connections.pop(str(user_id), None)
    finally:
        if active_connections.get(str(user_id)) is websocket:
            active_connections.pop(str(user_id), None)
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

    websocket = active_connections.get(str(user_id))
    if websocket:
        await websocket.send_json({"type": "new", "data": text})