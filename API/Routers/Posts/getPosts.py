from fastapi import APIRouter
from Database.Conn.posts import connect_database,poolPost
from Database.Conn.release_database import release_database
from Database.Conn.redis import redis_client
import json
from fastapi.encoders import jsonable_encoder
from Services.qrcode import get_qrcode
router = APIRouter()
CACHE_KEY = "posts:getposts:v1"
CACHE_TTL = 60
@router.get('/getPosts')
def getPosts():
    connPosts = None
    cursorPosts = None
    try:
        cached = redis_client.get(CACHE_KEY)
        if cached:
            return json.loads(cached)
    except Exception as e:
        print(f'Redis Error {str(e)}')
    try:
        connPosts, cursorPosts = connect_database()
        cursorPosts.execute("""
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
                p.link_qrcode,

                u.name,
                u.image_url AS user_image_url,

                COALESCE(c.comments, '[]'::json) AS comments

            FROM "Posts" p

            LEFT JOIN users u
                ON p.session_token = u.session_token

            LEFT JOIN LATERAL (
                SELECT
                    json_agg(
                        json_build_object(
                            'text', comment.text,
                            'session_token', comment_user.session_token,
                            'name', cu.name,
                            'image_url', cu.image_url
                        )
                    ) AS comments

                FROM unnest(p.comments) WITH ORDINALITY AS comment(text, position)

                LEFT JOIN unnest(p.comments_session_token)
                    WITH ORDINALITY AS comment_user(session_token, position)
                    USING (position)

                LEFT JOIN users cu
                    ON cu.session_token = comment_user.session_token

            ) c ON TRUE;
        """)
        results = cursorPosts.fetchall()
        posts = []
        for row in results:
            qrcode = None
            if row[10]:
                qrcode_result = get_qrcode(row[10])
                if qrcode_result["Status"]:
                    qrcode = qrcode_result["Qrcode"]
                else:
                    return {"Status": False, "Error": qrcode_result["Error"]}
            post = {
                "id": row[0],
                "title": row[1],
                "description": row[2],
                "post_image_url": row[3],
                "session_token": row[4],
                "likes": row[5],
                "deslikes": row[6],
                "viewsQuantity": row[7],
                "chart_value": row[8],
                "chart_type": row[9],
                "qrcode": qrcode    ,
                "name": row[11],
                "image_url": row[12],     
                "comments": row[13]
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
