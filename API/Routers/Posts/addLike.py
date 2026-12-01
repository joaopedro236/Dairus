from Database.Conn.posts import connect_database, poolPost 
from Database.Conn.release_database import release_database
from fastapi import APIRouter, Request
from Schemas.Posts.like import idPostSchema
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
                likes = CASE
                    WHEN liked_by_user_session_token = %s::uuid THEN GREATEST(likes - 1, 0)
                    ELSE likes + 1
                END,
                liked_by_user_session_token = CASE
                    WHEN liked_by_user_session_token = %s::uuid THEN NULL
                    ELSE %s::uuid
                END
            WHERE id = %s
            AND (
                liked_by_user_session_token IS NULL
                OR liked_by_user_session_token = %s::uuid
            )
            RETURNING likes, liked_by_user_session_token IS NOT NULL
        """, (
            session_token,
            session_token,
            session_token,
            data.post_id,
            session_token,
        ))

        result = cursor.fetchone()

        conn.commit()

        if result:
            return {
                "Status": True,
                "message": "Like atualizado!",
                "likes": result[0],
                "liked": result[1],
            }

        return {
            "Status": False,
            "message": "Não foi possível atualizar o like desse post."
        }
    except Exception as e:
        return {"Status": False, 'Error': str(e)}
    finally:
        release_database(conn, cursor, poolPost)