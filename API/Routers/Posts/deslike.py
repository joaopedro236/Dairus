from Database.Conn.posts import connect_database, poolPost 
from Database.Conn.release_database import release_database
from fastapi import APIRouter, Request
from Schemas.Posts.like import idPostSchema
from Services.date import date
from Routers.Users.notificationCenter import notify_user
from Services.preferences import update_user_preferences

router = APIRouter()
@router.post('/deslike')
async def deslike(data: idPostSchema, request: Request):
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
            deslikes = CASE
                WHEN %s::uuid = ANY(disliked_by_user_session_token)
                THEN GREATEST(deslikes - 1, 0)
                ELSE deslikes + 1
            END,
            disliked_by_user_session_token = CASE
                WHEN %s::uuid = ANY(disliked_by_user_session_token)
                THEN array_remove(disliked_by_user_session_token, %s::uuid)
                ELSE array_append(disliked_by_user_session_token, %s::uuid)
            END
        WHERE id = %s
        RETURNING
            deslikes,
            %s::uuid = ANY(disliked_by_user_session_token) AS disliked,
            (
                SELECT id
                FROM users
                WHERE users.session_token = %s::uuid
            ) AS disliker_id
    """, (
        session_token,
        session_token,
        session_token,
        session_token,
        data.post_id,
        session_token,
        session_token,
    ))

        result = cursor.fetchone()

        if result:
            if result[1]:
                update_user_preferences(cursor, session_token, data.post_id, -1)
            conn.commit()
            disliker_id = result[2]
            if disliker_id:
                await notify_user(
                    disliker_id,
                    f"(Você deu deslike!) Você deu deslike em um post! {date()}",
                )
            return {
                "Status": True,
                "message": "Deslike atualizado!",
                "deslikes": result[0],
                "disliked": result[1],
            }

        return {
            "Status": False,
            "message": "NÃ£o foi possÃ­vel atualizar o deslike desse post."
        }
    except Exception as e:
        return {"Status": False, 'Error': str(e)}
    finally:
        release_database(conn, cursor, poolPost)
