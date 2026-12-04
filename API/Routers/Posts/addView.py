from Schemas.Posts.addView import AddViewSchema
from fastapi import APIRouter
from Database.Conn.posts import connect_database, poolPost
from Database.Conn.release_database import release_database
router = APIRouter()
@router.post('/addView')
def addView(data:AddViewSchema,   ):
    conn = None
    cursor = None
    try:
     
        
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
        conn.commit()
        return {"Status":True}
    except Exception as e:
        return {'Status': False,'Error': str(e)}
    finally:
        release_database(conn, cursor, poolPost)
