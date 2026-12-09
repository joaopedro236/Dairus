from Database.Conn.users import connect_database, poolUser
from Database.Conn.release_database import release_database
from fastapi import APIRouter, Request
from Schemas.Users.addReposted import addRespostedSchema
router = APIRouter()
@router.post('/addReposted')
def addReposted(data: addRespostedSchema,request: Request):
    conn = None
    cursor = None
    try:
        session_token = request.cookies.get('user_session_token')
        if not session_token:
            return {'Status': False, 'Error': 'not session_token'}
        conn, cursor = connect_database()
        cursor.execute("""
            UPDATE users
            SET reposted = array_append(
                reposted,
                (SELECT id FROM "Posts"
                 WHERE title = %s AND description = %s
                 LIMIT 1)
            )
            WHERE session_token = %s
            AND EXISTS (
                SELECT 1 FROM "Posts"
                WHERE title = %s AND description = %s
            )
        """, (
            data.name,
            data.description,
            session_token,
            data.name,
            data.description
        ))

        if cursor.rowcount == 0:
            return {'Status': False, 'Error': 'Post or user not found'}

        conn.commit()

        return {'Status': True}
    except Exception as e:
        return {'Status': False, 'Error': str(e)}
    finally:
        release_database(conn, cursor, poolUser)