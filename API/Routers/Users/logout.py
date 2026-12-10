from fastapi import APIRouter, Request, Response
from Database.Conn.release_database import release_database
from Database.Conn.users import connect_database, poolUser

router = APIRouter()


@router.post("/logout")
def logout(request: Request, response: Response):
    conn = None
    cursor = None
    try:
        response.delete_cookie(
            key="user_session_token",
            httponly=True,
            samesite="none",
            secure=True,
            path="/",
        )

        session_token = request.cookies.get("user_session_token")
        if session_token:
            conn, cursor = connect_database()
            cursor.execute(
                "UPDATE users SET active = false WHERE session_token = %s",
                (session_token,),
            )
            conn.commit()

        return {"Status": True}
    except Exception as e:
        if conn:
            conn.rollback()
        return {"Status": False, "Error": str(e)}
    finally:
        release_database(conn, cursor, poolUser)