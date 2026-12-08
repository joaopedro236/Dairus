from fastapi import APIRouter, Request
from Database.Conn.release_database import release_database
from Database.Conn.users import connect_database, poolUser

router = APIRouter()


@router.get("/GetProfile")
def getProfile(request: Request):
    conn = None
    cursor = None
    try:
        session_token = request.cookies.get("user_session_token")
        if not session_token:
            return {"Status": False, "Error": "not session_token"}
        conn, cursor = connect_database()
        cursor.execute(
            """
    SELECT
        name,
        description,
        image_url,
        followers_quantity,
        following_quantity,
        posts_quantity,
        COALESCE(
            %s::uuid = ANY(follower_session_token),
            FALSE
        ) AS is_following
    FROM users
    WHERE session_token != %s::uuid
    """,
            (session_token, session_token),
        )

        response = cursor.fetchall()
        profiles = []
        for row in response:
            profile = {
                "name": row[0],
                "description": row[1],
                "image_url": row[2],
                "followersQuantity": row[3],
                "followingQuantity": row[4],
                "postsQuantity": row[5],
                "isFollowing": row[6],
            }
            profiles.append(profile)
        return {"Status": True, "Profiles": profiles}

    except Exception as e:
        return {"Status": False, "Error": str(e)}
    finally:
        release_database(conn, cursor, poolUser)
