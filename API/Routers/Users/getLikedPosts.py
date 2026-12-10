from fastapi import APIRouter, Request
from Database.Conn.release_database import release_database
from Database.Conn.posts import connect_database, poolPost
from Services.qrcode import get_qrcode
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
                    p.likes,
                    p.deslikes,
                    p."viewsQuantity",
                    p.chart_value,
                    p.chart_type,
                    p.link_qrcode,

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
                    END AS user_disliked,

                    CASE
                        WHEN p.id = ANY(COALESCE(viewer.reposted, ARRAY[]::INTEGER[]))
                        THEN TRUE
                        ELSE FALSE
                    END AS user_reposted,

                    COALESCE(c.comments, '[]'::json) AS comments,
                    u.active AS user_active,
                    p.globe,
                    p.globe_locations

                FROM "Posts" p

                LEFT JOIN users u
                    ON p.session_token = u.session_token

                LEFT JOIN users viewer
                    ON viewer.session_token = %s

                LEFT JOIN LATERAL (
                    SELECT
                        json_agg(
                            json_build_object(
                                'text', comment.text,
                                
                                'name', cu.name,
                                'comment_image_url', cu.image_url,
                                'active', cu.active
                            )
                            ORDER BY comment.position
                        ) AS comments

                    FROM unnest(p.comments)
                        WITH ORDINALITY AS comment(text, position)

                    LEFT JOIN unnest(p.comments_session_token)
                        WITH ORDINALITY AS comment_user(session_token, position)
                        USING (position)

                    LEFT JOIN users cu
                        ON cu.session_token = comment_user.session_token

                ) c ON TRUE;
        """, (session_token, session_token, session_token))

        posts = cursor.fetchall()
        liked_posts = []
        desliked_posts = []
        for row in posts:
            qrcode = None
            if row[9]:
                qrcode_result = get_qrcode(row[9])
                if qrcode_result["Status"]:
                    qrcode = qrcode_result["Qrcode"]
                else:
                    print(f"QR Code Error: {qrcode_result['Error']}")
            if row[12]:
                post = {
                    "id": row[0],
                    "title": row[1],
                    "description": row[2],
                    "post_image_url": row[3],
                    "likes": row[4],
                    "deslikes": row[5],
                    "viewsQuantity": row[6],
                    "chart_value": row[7],
                    "chart_type": row[8],
                    "qrcode": qrcode,
                    "name": row[10],
                    "image_url": row[11],
                    "user_liked": row[12],
                    "user_disliked": row[13],
                    "reposted": row[14],
                    "comments": row[15],
                    "active": row[16],
                    "globe": row[17],
                    "globe_locations": row[18]
                }
                liked_posts.append(post)
            elif row[13]: 
                post = {
                    "id": row[0],
                    "title": row[1],
                    "description": row[2],
                    "post_image_url": row[3],
                    "likes": row[4],
                    "deslikes": row[5],
                    "viewsQuantity": row[6],
                    "chart_value": row[7],
                    "chart_type": row[8],
                    "qrcode": qrcode,
                    "name": row[10],
                    "image_url": row[11],
                    "user_liked": row[12],
                    "user_disliked": row[13],
                    "reposted": row[14],
                    "comments": row[15],
                    "active": row[16],
                    "globe": row[17],
                    "globe_locations": row[18]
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
