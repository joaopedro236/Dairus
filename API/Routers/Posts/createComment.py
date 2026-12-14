from fastapi import APIRouter, Request
from Database.Conn.release_database import release_database
from Database.Conn.posts import connect_database,poolPost
from Schemas.Posts.createComment import createCommentSchema
from Validation.editProfileValidation import editProfileValidation
from Services.notification import notification
from Services.date import date
from Routers.Users.notificationCenter import notify_user
from Services.preferences import update_user_preferences

router = APIRouter()
@router.post('/createComment')
async def createComment(data: createCommentSchema, request:Request):
    conn = None
    cursor = None
    try:
        session_token = request.cookies.get("user_session_token")
        if not session_token:
            return {'Status': False, 'Error': 'Not user'}
        
        conn,cursor = connect_database()
        createCommentValidation = editProfileValidation(data.comment, None)
        if not createCommentValidation["Status"]:
            return createCommentValidation
        cursor.execute("""
            UPDATE "Posts" AS p
            SET
                comments = array_append(p.comments, %s),
                comments_session_token = array_append(p.comments_session_token, %s)
            FROM users AS u
            WHERE
                u.session_token = %s
                AND p.id = %s
                AND p.title = %s    
            RETURNING
                u.name,
                u.image_url,
                u.active,
                (
                    SELECT id
                    FROM users
                    WHERE users.session_token = p.session_token
                ) AS owner_id,
                u.id AS commenter_id
        """, (
            data.comment,
            session_token,
            session_token,
            data.id,
            data.title  
        ))

        response = cursor.fetchone()

        if not response:
            conn.rollback()
            return {'Status': False, 'Error': 'Post ou usuário não encontrado'}

        comment_user_name = response[0]
        comment_user_image = response[1]
        comment_user_active = response[2]
        owner_id = response[3]
        commenter_id = response[4]

        update_user_preferences(cursor, session_token, data.id)
        conn.commit()

        if owner_id:
            if owner_id == commenter_id:
                notification_result = {"Status": False, "Skipped": "self-comment"}
            else:
                notification_result = notification(
                    "Novo comentário na sua publicação!",
                    owner_id
                )
        else:
            notification_result = {
                "Status": False,
                "Error": "Post owner not found"
            }

        await notify_user(
            commenter_id,
            f"(Você comentou!) Você comentou em um post! {date()}",
        )

        return {
            'Status': True,
            'newComment': data.comment,
            'newCommentUserName': comment_user_name,
            'newCommentUserImageUrl': comment_user_image,
            'newCommentUserActive': comment_user_active,
            'notification': notification_result
        }
    except Exception as e:
        return {"Status": False, 'Error': str(e)}
    finally:
        release_database(conn, cursor, poolPost)