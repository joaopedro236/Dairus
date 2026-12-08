from fastapi import APIRouter, Request
from Database.Conn.users import connect_database, poolUser
from Database.Conn.release_database import release_database
from Schemas.Users.followProfile import followProfile

router = APIRouter()


@router.post("/followProfile")
def followProfile(data: followProfile, request: Request):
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
                    SELECT session_token, follower_session_token
                    FROM users
                    WHERE name = %s AND description = %s
                    FOR UPDATE
                ),
                action AS (
                    SELECT
                        CASE
                            WHEN %s::uuid = ANY(follower_session_token) THEN FALSE
                            ELSE TRUE
                        END AS should_follow
                    FROM target
                ),
                updated_target AS (
                    UPDATE users
                    SET
                        followers_quantity = followers_quantity +
                            CASE WHEN action.should_follow THEN 1 ELSE -1 END,
                        follower_session_token = CASE
                            WHEN action.should_follow
                            THEN array_append(users.follower_session_token, %s::uuid)
                            ELSE array_remove(users.follower_session_token, %s::uuid)
                        END
                    FROM action
                    WHERE users.name = %s AND users.description = %s
                    RETURNING action.should_follow
                )
                UPDATE users
                SET following_quantity = following_quantity +
                    CASE WHEN updated_target.should_follow THEN 1 ELSE -1 END
                FROM updated_target
                WHERE users.session_token = %s::uuid
                RETURNING updated_target.should_follow;
    """,
            (
                data.name,
                data.description,
                session_token,
                session_token,
                session_token,
                data.name,
                data.description,
                session_token,
            ),
        )
        conn.commit()
        return {"Status": True}
    except Exception as e:
        return {"Status": False, "Error": str(e)}
    finally:
        release_database(conn, cursor, poolUser)
