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
        cursor.execute('''insert into "Posts"(
                 comment, comments_session_token
                 where id = %s and title = %s
                 ) values (%s, %s)''', (data.post_id, data.title, data.comment, session_token))
        conn.commit()
        return {'Status': True}
    except Exception as e:
        return {"Status": False, 'Error': str(e)}
    finally:
        release_database(conn, cursor, poolPost)