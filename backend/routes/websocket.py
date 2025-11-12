from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from jose import jwt , JWTError
import os
from dotenv import load_dotenv

load_dotenv()

SECRET_KEY = os.getenv("SECRET_KEY", "supersecretkey")
ALGORITHM = "HS256"

router = APIRouter()

connections: dict[str, WebSocket] = {}

@router.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):

    token = websocket.query_params.get("token")
    if not token:
        await websocket.close(code=1008)
        return

    try:
        payload = jwt.decode(token, SECRET_KEY,algorithms = [ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            await websocket.close(code=1008) # policy violation
            return
    except JWTError:
        await websocket.close(code=1008)
        return

    # if valid , accept the connection

    await websocket.accept()
    connections[username] = websocket
    print(f"[ws] {username} connected.Total connections: {len(connections)}")

    await broadcast_users()
    
    # notifying others that this user is online
    try:
        for other_ws in list(connections.values()):
            if other_ws is not websocket:
                try:
                    await other_ws.send_text(f"SERVER: {username} is online")
                except Exception:
                    pass

        while True:
            data = await websocket.receive_text()
            if not data:
                continue

            if data.startswith("To:") and "|" in data:
                header,payload = data.split("|",1)
                to_user = header.split(":",1)[1].strip()

                if to_user in connections:
                    try:
                        await connections[to_user].send_text(f"{username}: {payload}")

                    except Exception:
                        await websocket.send_text(f"SERVER: Failed to send text to {to_user}")
                else:
                    await websocket.send_text(f"SERVER: {to_user} is not online or Not available")
            else:
                await websocket.send_text("SERVER: Invalid format. Valid Format: 'TO:recipient|message' ")
    except WebSocketDisconnect:
        pass
    finally:
        if username in connections and connections[username] is websocket:
            del connections[username]
        print(f"{username} diconnected.Total connections {len(connections)}")

        for other_ws in list(connections.values()):
            try:
                await other_ws.send_text(f"SERVER: {username} went offline")
            except Exception:
                pass

        await broadcast_users()

async def broadcast_users():
    users = list(connections.keys())
    for ws in list(connections.values()):
        try:
            await ws.send_json({"type": "users", "users": users})
        except Exception:
            pass