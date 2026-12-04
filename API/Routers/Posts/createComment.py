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
            UPDATE "Posts"
            SET
                comments = array_append(comments, %s),
                comments_session_token = array_append(comments_session_token, %s)
            WHERE id = %s AND title = %s
        ''', (data.comment, session_token, data.id, data.title))
        conn.commit()
        return {'Status': True}
    except Exception as e:
        return {"Status": False, 'Error': str(e)}
    finally:
        release_database(conn, cursor, poolPost)