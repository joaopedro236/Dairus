from fastapi import APIRouter,Request
from Database.Conn.users import connect_database,poolUser
from Database.Conn.release_database import release_database
router = APIRouter()


def _set_user_active(request: Request, active: bool):
    conn = None
    cursor = None
    try:
        session_token = request.cookies.get('user_session_token')
        if not session_token:
            return {'Status': False, 'Error': 'Not user'}
        conn, cursor = connect_database()
        cursor.execute('''
        update  users
        set active = %s
        where session_token = %s''', (active, session_token))
        conn.commit()
        return {'Status': True}
    except Exception as e:
        return {'Status': False, 'Error': str(e)}
    finally:
        release_database(conn,cursor, poolUser)


@router.patch('/activeUser')
def activeUser(request: Request):
    return _set_user_active(request, True)


@router.patch('/inactiveUser')
def inactiveUser(request: Request):
    return _set_user_active(request, False)