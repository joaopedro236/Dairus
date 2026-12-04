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
        WHEN %s::uuid = ANY(liked_by_user_session_token)
            THEN GREATEST(likes - 1, 0)
        ELSE likes + 1
    END,
    liked_by_user_session_token = CASE
        WHEN %s::uuid = ANY(liked_by_user_session_token)
            THEN array_remove(liked_by_user_session_token, %s::uuid)
        ELSE array_append(liked_by_user_session_token, %s::uuid)
    END
WHERE id = %s
RETURNING
    likes,
    %s::uuid = ANY(liked_by_user_session_token) AS liked
        """, (
    session_token,
    session_token,
    session_token,
    session_token,
    data.post_id,
    session_token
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
            "message": "NÃ£o foi possÃ­vel atualizar o like desse post."
        }
    except Exception as e:
        return {"Status": False, 'Error': str(e)}
    finally:
        release_database(conn, cursor, poolPost)
