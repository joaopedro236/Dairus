from fastapi import APIRouter, Request
from Database.Conn.release_database import release_database
from Database.Conn.users import connect_database, poolUser

router = APIRouter()


@router.get("/GetProfile/{profilesQuantity}")
def getProfile(profilesQuantity:int,request: Request):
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
        profile_user.name,
        profile_user.description,
        profile_user.image_url,
        profile_user.followers_quantity,
        profile_user.following_quantity,
        profile_user.posts_quantity,
        profile_user.active,
        COALESCE(
            %s::uuid = ANY(profile_user.follower_session_token),
            FALSE
        ) AS is_following,
        COALESCE(
            (
                SELECT json_agg(
                    json_build_object(
                        'id', p.id,
                        'title', p.title,
                        'description', p.description,
                        'post_image_url', p.image_url,
                        'likes', p.likes,
                        'deslikes', p.deslikes,
                        'viewsQuantity', p."viewsQuantity",
                        'chart_value', p.chart_value,
                        'chart_type', p.chart_type,
                        'name', post_author.name,
                        'image_url', post_author.image_url,
                        'active', post_author.active,
                        'globe', p.globe,
                        'globe_locations', p.globe_locations,
                        'reposted',
                            p.id = ANY(COALESCE(viewer.reposted, ARRAY[]::INTEGER[]))
                    )
                    ORDER BY reposted_item.position DESC
                )
                FROM unnest(
                    COALESCE(profile_user.reposted, ARRAY[]::INTEGER[])
                ) WITH ORDINALITY AS reposted_item(post_id, position)
                JOIN "Posts" p
                    ON p.id = reposted_item.post_id
                LEFT JOIN users post_author
                    ON post_author.session_token = p.session_token
            ),
            '[]'::json
        ) AS reposted_posts,
        profile_user.id
    FROM users profile_user
    LEFT JOIN users viewer
        ON viewer.session_token = %s::uuid
    WHERE profile_user.session_token != %s::uuid
    LIMIT %s
    """,
            (session_token, session_token, session_token, profilesQuantity),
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
                "active": row[6],
                "isFollowing": row[7],
                "repostedPosts": row[8] or [],
                "id": row[9],
            }
            profiles.append(profile)
        return {"Status": True, "Profiles": profiles}

    except Exception as e:
        return {"Status": False, "Error": str(e)}
    finally:
        release_database(conn, cursor, poolUser)
