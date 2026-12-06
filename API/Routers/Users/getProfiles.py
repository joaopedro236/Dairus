from fastapi import APIRouter
from Database.Conn.release_database import release_database
from Database.Conn.users import connect_database, poolUser
router = APIRouter()
@router.get('/GetProfile')
def getProfile():
    conn = None
    cursor =  None
    try:
        conn, cursor = connect_database()
        cursor.execute("""
        select name, description, image_url,followers_quantity,
        following_quantity, posts_quantity from users""")
        response = cursor.fetchall()
        profiles = []
        for row in response:
            profile = {
                'name': row[0],
                'description': row[1],
                'image_url': row[2],
                'followers_quantity': row[3],
                'following_quantity': row[4],
                'post_quantity': row[4],
            }
            profiles.append(profile)
        return {'Status': True, "Profiles": profiles}
    
    except Exception as e:
        return {'Status': False, 'Error': str(e)}
    finally:
        release_database(conn, cursor, poolUser)