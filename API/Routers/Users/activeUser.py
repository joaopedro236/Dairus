from fastapi import APIRouter,Request
from Database.Conn.users import connect_database,poolUser
from Database.Conn.release_database import release_database
router = APIRouter()
@router.patch('/activeUser')
def activeUser(request: Request):
    conn = None
    cursor = None
    try:
        session_token = request.cookies.get('user_session_token')
        if not session_token:
            return {'Status': False, 'Error': 'Not user'}
        conn, cursor = connect_database()
        cursor.execute('''
        update  users
        set active = NOT active 
        where session_token = %s''', (session_token,))
        conn.commit()
        return {'Status': True}
    except Exception as e:
        return {'Status': False, 'Error': str(e)}
    finally:
        release_database(conn,cursor, poolUser)