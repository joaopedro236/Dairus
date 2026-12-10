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
            await connection.send_json({"type": "presence", "status": "connected"})

        while True:
            message = await websocket.receive_text()

            for uid, connection in list(connections[room_id].items()):
                if uid != user_id:
                    await connection.send_json({
                        "type": "message",
                        "user": user_id,
                        "message": message
                    })

    except WebSocketDisconnect:
        room = connections.get(room_id, {})
        if room.get(user_id) is websocket:
            room.pop(user_id, None)
            for connection in room.values():
                await connection.send_json({"type": "presence", "status": "waiting"})
        if not room:
            connections.pop(room_id, None)