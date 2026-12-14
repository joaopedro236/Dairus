from Database.Conn.users import connect_database, poolUser
from Database.Conn.release_database import release_database
from fastapi import APIRouter, Request
from Schemas.Users.addReposted import addRespostedSchema
from Services.notification import notification
from Services.date import date
from Routers.Users.notificationCenter import notify_user
from Services.preferences import update_user_preferences
router = APIRouter()
@router.post('/addReposted')
async def addReposted(data: addRespostedSchema,request: Request):
    conn = None
    cursor = None
    try:
        session_token = request.cookies.get('user_session_token')
        if not session_token:
            return {'Status': False, 'Error': 'not session_token'}
        conn, cursor = connect_database()
        cursor.execute("""
            UPDATE users
            SET reposted = CASE
                WHEN %s = ANY(COALESCE(reposted, ARRAY[]::INTEGER[]))
                    THEN array_remove(
                        COALESCE(reposted, ARRAY[]::INTEGER[]),
                        %s
                    )
                ELSE array_append(
                    COALESCE(reposted, ARRAY[]::INTEGER[]),
                    %s
                )
            END
            WHERE session_token = %s
            AND EXISTS (SELECT 1 FROM "Posts" WHERE id = %s)
            RETURNING
                %s = ANY(COALESCE(reposted, ARRAY[]::INTEGER[])) AS reposted,
                id AS reposter_id,
                name AS reposter_name,
                (
                    SELECT post_owner.id
                    FROM "Posts" AS post
                    JOIN users AS post_owner
                        ON post_owner.session_token = post.session_token
                    WHERE post.id = %s
                ) AS post_owner_id
        """, (
            data.post_id,
            data.post_id,
            data.post_id,
            session_token,
            data.post_id,
            data.post_id,
            data.post_id
        ))
        result = cursor.fetchone()
        if not result:
            return {'Status': False, 'Error': 'Post or user not found'}

        reposted, request_user_id, request_user_name, post_owner_id = result
        if reposted:
            update_user_preferences(cursor, session_token, data.post_id)
        conn.commit()
        if reposted and post_owner_id and post_owner_id != request_user_id:
            notification_result = notification(
                "Alguém republicou sua publicação!",
                post_owner_id
            )
            await notify_user(
                request_user_id,
                f"(Repostagem) Você repostou um video! {date()}",
            )
        else:
            notification_result = {"Status": False, "Skipped": "not a new repost"}

        return {
            'Status': True,
            'reposted': reposted,
            'notification': notification_result
        }
    except Exception as e:
        return {'Status': False, 'Error': str(e)}
    finally:
        release_database(conn, cursor, poolUser)