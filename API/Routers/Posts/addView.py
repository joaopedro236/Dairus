from Schemas.Posts.addView import AddViewSchema
from fastapi import APIRouter, Request
from Database.Conn.posts import connect_database, poolPost
from Database.Conn.release_database import release_database
router = APIRouter()
@router.post('/addView')
def addView(request: Request    ):
    conn = None
    cursor = None
    try:
        conn, cursor = connect_database()
        
    except Exception as e:
        return {'Status': False,'Error': str(e)}
    finally:
        release_database(conn, cursor, poolPost)