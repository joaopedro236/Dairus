from fastapi import APIRouter, Request
from Database.Conn.release_database import release_database
from Database.Conn.posts import connect_database,poolPost
from Schemas.Posts.createComment import createCommentSchema
from Validation.editProfileValidation import editProfileValidation
router = APIRouter()
@router.post('/createComment')
def createComment(data: createCommentSchema, request:Request):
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
        cursor.execute('''
            UPDATE "Posts" AS p
            SET
                comments = array_append(p.comments, %s),
                comments_session_token = array_append(p.comments_session_token, %s),
                comments_name = array_append(p.comments_name, u.name),
                comments_image_url = array_append(p.comments_image_url, u.image_url)
            FROM "Users" AS u
            WHERE
                u.session_token = %s
                AND p.id = %s
                AND p.title = %s
            RETURNING u.name, u.image_url
        ''', (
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

        conn.commit()

        return {
            'Status': True,
            'newComment': data.comment,
            'newCommentUserName': response[0],
            'newCommentUserImageUrl': response[1]
        }
    except Exception as e:
        return {"Status": False, 'Error': str(e)}
    finally:
        release_database(conn, cursor, poolPost)