from fastapi import APIRouter, Request
from Database.Conn.release_database import release_database
from Database.Conn.users import connect_database, poolUser
from Services.qrcode import get_qrcode
router = APIRouter()


@router.get("/getUser")
def getUser(request: Request):
    conn = None
    cursor = None
    try:
        conn, cursor = connect_database()
        session_token = request.cookies.get("user_session_token")
        if not session_token:
            return {"Status": False, "Message": "Don't have an account"}
        cursor.execute(
            """
                SELECT
                    p.id,
                    u.name,
                    u.description,
                    u.image_url,
                    u.followers_quantity,
                    u.following_quantity,
                    u.posts_quantity,
                    p.title,
                    p.description,
                    p.image_url,
                    p.likes,
                    p.deslikes,
                    p."viewsQuantity",
                    p.chart_value,
                    p.chart_type,
                    p.link_qrcode,

                    COALESCE(c.comments, '[]'::json) AS comments,
                    u.id,
                    u.reposted

                FROM users u

                LEFT JOIN "Posts" p
                    ON u.session_token = p.session_token

                LEFT JOIN LATERAL (
                    SELECT
                        json_agg(
                            json_build_object(
                                'text', comment.text,
                                
                                'name', cu.name,
                                'comment_image_url', cu.image_url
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

                ) c ON TRUE

                WHERE u.session_token = %s;
    """,
            (session_token,),
        )
        response = cursor.fetchall()
        if not response:
            return {"Status": False, "Message": "User not found"}
        qrcode = None
        if response[0][15]:
            qrcode_result = get_qrcode(response[0][15])
            if qrcode_result["Status"]:
                qrcode = qrcode_result["Qrcode"]
            else:
                return {"Status": False, "Error": qrcode_result["Error"]}
        posts = [
            {
                "id": row[0],
                "title": row[7],
                "description": row[8],
                "post_image_url": row[9],
                "likes": row[10],
                "deslikes": row[11],
                "viewsQuantity": row[12],
                "chart_value": row[13],
                "chart_type": row[14],  
                "qrcode": qrcode,
                "comments": row[16],
                "reposted": row[0] in (response[0][18] or [])
            }
            for row in response
            if row[7] is not None
        ]
        return {
            "Status": True,
            "id": str(response[0][17]),
            "name": response[0][1],
            "description": response[0][2],
            "image_url": response[0][3],
            "followersQuantity": response[0][4],
            "followingQuantity": response[0][5],
            "postsQuantity": response[0][6],
            "posts": posts,
        }
    except Exception as e:
        return {"Status": False, "Error": str(e)}
    finally:
        release_database(conn, cursor, poolUser)

