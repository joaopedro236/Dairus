from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from Database.Conn.users import connect_database, poolUser
from Database.Conn.release_database import release_database

router = APIRouter()
active_connections: dict[str, WebSocket] = {}


@router.websocket("/notificationCenter/{userID}")
async def notificationCenter(websocket: WebSocket, user_id: str):
    await websocket.accept()
    active_connections[user_id] = websocket
    conn = None
    cursor = None
    try:
        conn, cursor = connect_database()
        cursor.execute(
            "SELECT notifications FROM users WHERE id = %s;", (user_id,)
        )
        row = cursor.fetchone()
        history = row[0] if row and row[0] else []
        await websocket.send_json({"type": "history", "data": history})
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        active_connections.pop(user_id, None)
    finally:
        release_database(conn, cursor, poolUser)

async def notify_user(user_id, text: str):
    conn = None
    cursor = None
    try:
        conn, cursor = connect_database()
        cursor.execute(
            """INSERT INTO users (id, notifications)
                VALUES (%s, ARRAY[%s])
                ON CONFLICT (id)
                DO UPDATE SET notifications = array_append(
                    COALESCE(users.notifications, '{}'), 
                    EXCLUDED.notifications[1]
                );
            """,
            (user_id, text)
        )
        conn.commit()
    finally:
        release_database(conn, cursor,poolUser      )

    websocket = active_connections.get(user_id)
    if websocket:
        await websocket.send_text(text)