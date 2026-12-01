from Database.Conn.posts import connect_database, poolPost 
from Database.Conn.release_database import release_database
from fastapi import APIRouter, Request
from Schemas.Posts.addLike import idPostSchema
router = APIRouter()
@router.post('/addLike')
def addLike(data: idPostSchema, request: Request):
    conn = None
    cursor = None
    try:
        session_token = request.cookies.get("user_session_token")
        if not session_token:
            return {"Status": False, "Message": "Don't have an account"}
        conn, cursor = connect_database()
        cursor.execute("""
            UPDATE "Posts"
            SET
                "Likes" = "Likes" + 1,
                liked_by_user_session_token = %s
            WHERE id = %s
            AND liked_by_user_session_token IS NULL
            RETURNING "Likes"
        """, (session_token, data.post_id))

        result = cursor.fetchone()

        conn.commit()

        if result:
            return {
                "Status": True,
                "message": "Like adicionado!"
            }

        return {
            "Status": False,
            "message": "Você já curtiu esse post ou ele não existe."
        }
    except Exception as e:
        return {"Status": False, 'Error': str(e)}
    finally:
        release_database(conn, cursor, poolPost)