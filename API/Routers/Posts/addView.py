from Schemas.Posts.addView import AddViewSchema
from fastapi import APIRouter, Request
from Database.Conn.posts import connect_database, poolPost
from Database.Conn.release_database import release_database
from Services.preferences import update_user_preferences
router = APIRouter()
@router.post('/addView')
def addView(data: AddViewSchema, request: Request):
    conn = None
    cursor = None
    try:
        session_token = request.cookies.get("user_session_token")
        if not session_token:
            return {"Status": False, "Error": "Not user"}
        
        conn, cursor = connect_database()
        cursor.execute('''
            SELECT id FROM "Posts" WHERE id = %s AND title = %s''', (data.id, data.title))
        post = cursor.fetchone()
        if not post:
            return {"Status": False, "Error": "Post not found"}
        cursor.execute('''
        update "Posts"
        set "viewsQuantity" = "viewsQuantity" +1
        where id = %s and title = %s''', (data.id, data.title))
        update_user_preferences(cursor, session_token, data.id)
        conn.commit()
        return {"Status":True}
    except Exception as e:
        return {'Status': False,'Error': str(e)}
    finally:
        release_database(conn, cursor, poolPost)
