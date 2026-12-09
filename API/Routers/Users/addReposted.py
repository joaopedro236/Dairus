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
            RETURNING %s = ANY(COALESCE(reposted, ARRAY[]::INTEGER[]))
        """, (
            data.post_id,
            data.post_id,
            data.post_id,
            session_token,
            data.post_id,
            data.post_id
        ))
        result = cursor.fetchone()
        if not result:
            return {'Status': False, 'Error': 'Post or user not found'}

        conn.commit()

        return {'Status': True, 'reposted': result[0]}
    except Exception as e:
        return {'Status': False, 'Error': str(e)}
    finally:
        release_database(conn, cursor, poolUser)