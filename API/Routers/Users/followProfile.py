from fastapi import APIRouter, Request
from Database.Conn.users import connect_database, poolUser
from Database.Conn.release_database import release_database
from Schemas.Users.followProfile import followProfile
from Services.notification import notification
from Services.date import date
from Routers.Users.notificationCenter import notify_user
router = APIRouter()


@router.post("/followProfile")
async def followProfile(data: followProfile, request: Request):
    conn = None
    cursor = None
    try:
        session_token = request.cookies.get("user_session_token")
        if not session_token:
            return {"Status": False, "Error": "not session_token"}
        conn, cursor = connect_database()
        cursor.execute(
            """
            WITH target AS (
                SELECT session_token, follower_session_token, id
                FROM users
                WHERE name = %s
                AND description = %s
                AND session_token != %s::uuid
                FOR UPDATE
            ),
            action AS (
                SELECT
                    NOT (
                        %s::uuid = ANY(
                            COALESCE(follower_session_token, ARRAY[]::uuid[])
                        )
                    ) AS should_follow
                FROM target
            ),
            updated_target AS (
                UPDATE users
                SET
                    followers_quantity = followers_quantity +
                        CASE WHEN action.should_follow THEN 1 ELSE -1 END,

                    follower_session_token = CASE
                        WHEN action.should_follow THEN
                            array_append(
                                COALESCE(users.follower_session_token, ARRAY[]::uuid[]),
                                %s::uuid
                            )
                        ELSE
                            array_remove(
                                COALESCE(users.follower_session_token, ARRAY[]::uuid[]),
                                %s::uuid
                            )
                    END
                FROM action
                WHERE users.name = %s
                AND users.description = %s
                RETURNING action.should_follow, users.id
            )
            UPDATE users
            SET following_quantity = following_quantity +
                CASE WHEN updated_target.should_follow THEN 1 ELSE -1 END
            FROM updated_target
            WHERE users.session_token = %s::uuid
            RETURNING
                updated_target.id,
                updated_target.should_follow,
                users.name,
                users.id;
            """,
            (
                data.name,
                data.description,
                session_token,
                session_token,
                session_token,
                session_token,
                data.name,
                data.description,
                session_token,
            ),
        )

        result = cursor.fetchone()
        conn.commit()
        if not result:
            return {"Status": False, "Error": "Post or user not found"}
        if result[0] and result[1]:
            notification_result = notification(
                f"{result[2]} começou a seguir você!",
                result[0]
            )
        else:
            notification_result = {"Status": False, "Skipped": "unfollow"}
        if result[0] and result[1]:
            await notify_user(
                result[0],
                f"(Novo seguidor!) {result[2]} começou a seguir você! {date()}",
            )
            await notify_user(
                result[3],
                f"(Você seguiu um perfil!) Você seguiu o perfil {data.name}! {date()}",
            )

        return {"Status": True, "notification": notification_result}
    except Exception as e:
        return {"Status": False, "Error": str(e)}
    finally:
        release_database(conn, cursor, poolUser)
