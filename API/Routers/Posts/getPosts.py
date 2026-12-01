from fastapi import APIRouter
from Database.Conn.posts import connect_database,poolPost
from Database.Conn.release_database import release_database
from Database.Conn.redis import redis_client
router = APIRouter()
CACHE_KEY = "posts:getposts:v1"
CACHE_TTL = 60
@router.get('/getPosts')
def getPosts():
    connPosts = None
    cursorPosts = None
    try:
        cached = redis_client.get(CACHE_KEY)
    except Exception as e:
        print(f'Redis Error {str(e)}')
    try:
        connPosts, cursorPosts = connect_database()
        cursorPosts.execute("""
            SELECT
                p.title,
                p.description,
                p.image_url,
                p.session_token,
                p.likes,
                p.deslikes,
                p."viewsQuantity",
                u.name,
                u.image_url
            FROM "Posts" p
            LEFT JOIN users u
                ON p.session_token = u.session_token
        """)
        results = cursorPosts.fetchall()
        posts = []
        for row in results:
            post = {
                "title": row[0],
                "description": row[1],
                "post_image_url": row[2],
                "session_token": row[3],
                "likes": row[4],
                "deslikes": row[5],
                "viewsQuantity": row[6],
                "name": row[7],
                "user_image_url": row[8]
            }
            posts.append(post)
        response = {"Status":True, "posts":posts}
        try:
            redis_client.setex(
                CACHE_KEY,
                CACHE_TTL,
                json.dumps(
                    jsonable_encoder(response),
                    ensure_ascii = False
                )
            )
        except Exception as e:
            print(f"Redis save Error: {str(e)}")
        return response
    except Exception as e:
        return {'Status': False, 'Error': str(e)}
    finally:
        release_database(connPosts, cursorPosts, poolPost)