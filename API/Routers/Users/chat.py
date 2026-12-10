from fastapi import APIRouter,WebSocket, WebSocketDisconnect
router = APIRouter()
connections = {}
@router.websocket("/chat/{room_id}/{user_id}")
async def chat(websocket: WebSocket, room_id: str, user_id: str):
    await websocket.accept()

    if room_id not in connections:
        connections[room_id] = {}

    connections[room_id][user_id] = websocket

    try:
        while True:
            message = await websocket.receive_text()

            for uid, connection in connections[room_id].items():
                if uid != user_id:
                    await connection.send_json({
                        "user": user_id,
                        "message": message
                    })

    except WebSocketDisconnect:
        connections[room_id].pop(user_id, None)