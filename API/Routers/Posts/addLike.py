from Database.Conn.posts import connect_database, poolPost
from Database.Conn.release_database import release_database
from fastapi import APIRouter, Request
from Schemas.Posts.like import idPostSchema
from Services.notification import notification
from Services.date import date
from Routers.Users.notificationCenter import notify_user
from Services.preferences import update_user_preferences

router = APIRouter()


@router.post("/addLike")
async def addLike(data: idPostSchema, request: Request):
    conn = None
    cursor = None
    try:
        session_token = request.cookies.get("user_session_token")
        if not session_token:
            return {"Status": False, "Message": "Don't have an account"}

        conn, cursor = connect_database()
        cursor.execute(
            """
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
                %s::uuid = ANY(liked_by_user_session_token) AS liked,
                (
                    SELECT id
                    FROM users
                    WHERE users.session_token = "Posts".session_token
                ) AS owner_id,
                (
                    SELECT id
                    FROM users
                    WHERE users.session_token = %s::uuid
                ) AS liker_id
        """,
            (
                session_token,
                session_token,
                session_token,
                session_token,
                data.post_id,
                session_token,
                session_token,
            ),
        )

        result = cursor.fetchone()

        if result:
            likes = result[0]
            liked = result[1]
            owner_id = result[2]
            liker_id = result[3]

            if liked:
                update_user_preferences(cursor, session_token, data.post_id)
            conn.commit()
            if not liked:
                notification_result = {"Status": False, "Skipped": "unlike"}
            elif not owner_id:
                notification_result = {"Status": False, "Error": "Post owner not found"}
            elif owner_id == liker_id:
                notification_result = {"Status": False, "Skipped": "self-like"}
            else:
                notification_result = notification(
                    "Alguém curtiu sua publicação!", owner_id
                )
            await notify_user(
                liker_id,
                f"(Você deu um like!) Você deu um like em um post! {date()}",
            )

            return {
                "Status": True,
                "message": "Like atualizado!",
                "likes": likes,
                "liked": liked,
                "notification": notification_result,
            }
        return {
            "Status": False,
            "message": "Não foi possivel atualizar o like desse pos t.",
        }
    except Exception as e:
        return {"Status": False, "Error": str(e)}
    finally:
        release_database(conn, cursor, poolPost)
