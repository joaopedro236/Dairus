from fastapi import APIRouter, Request
from Database.Conn.release_database import release_database
from Database.Conn.posts import connect_database, poolPost
router = APIRouter()
@router.get('/getLikedPost')
def getLikedPost(request: Request):
    conn = None
    cursor = None
    try:
        session_token = request.cookies.get('user_session_token')
        if not session_token:
            return {'Status': False , 'message': 'not user'}
        conn, cursor = connect_database()
        cursor.execute("""
            SELECT
                p.id,
                p.title,
                p.description,
                p.image_url,
                p.session_token,
                p.likes,
                p.deslikes,
                p."viewsQuantity",
                p.chart_value,
                p.chart_type,
                u.name,
                u.image_url,

                CASE
                    WHEN %s::uuid = ANY(p.liked_by_user_session_token)
                    THEN TRUE
                    ELSE FALSE
                END AS user_liked,

                CASE
                    WHEN %s::uuid = ANY(p.disliked_by_user_session_token)
                    THEN TRUE
                    ELSE FALSE
                END AS user_disliked

            FROM "Posts" p

            LEFT JOIN users u
                ON p.session_token = u.session_token
        """, (session_token, session_token))

        posts = cursor.fetchall()
        liked_posts = []
        desliked_posts = []
        for row in posts:
            if row[10]:
                post = {
                    "id": row[0],
                    "title": row[1],
                    "description": row[2],
                    "post_image_url": row[3],
                    "session_token": row[4],
                    "likes": row[5],
                    "deslikes": row[6],
                    "viewsQuantity": row[7],
                    "chart_type": row[8],
                    "name": row[9],
                    "image_url": row[10],
                    "user_liked": row[11],
                    "user_disliked": row[12]
                }
                liked_posts.append(post)
            elif row[11]: 
                post = {
                    "id": row[0],
                    "title": row[1],
                    "description": row[2],
                    "post_image_url": row[3],
                    "session_token": row[4],
                    "likes": row[5],
                    "deslikes": row[6],
                    "viewsQuantity": row[7],
                    "chart_type": row[8],
                    "name": row[9],
                    "image_url": row[10],
                    "user_liked": row[11],
                    "user_disliked": row[12]
                }
                desliked_posts.append(post)
        
        return {
            "Status": True,
            "liked_posts": liked_posts,
            "desliked_posts": desliked_posts
        }
    except Exception as e:
        return {"Status": False, 'Error': str(e)}
    finally:
        release_database(conn, cursor, poolPost)