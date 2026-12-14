import asyncio
import math
import re
from fastapi import APIRouter, File, Form, Form, File, UploadFile, UploadFile, Request

from Services.imgbb import imgbbUpload
from Database.Conn.posts import connect_database, poolPost
from Database.Conn.release_database import release_database
from Validation.editProfileValidation import editProfileValidation
from Services.date import date
from Routers.Users.notificationCenter import notify_user
from LLM.Training import identify_post_type
from LLM.dataset import ALLOWED_CATEGORIES
router = APIRouter()


@router.post("/createPost")
async def create_post(
    request: Request,
    title: str = Form(...),
    description: str = Form(...),
    image: UploadFile = File(None),
    chart_value: str | None = Form(None),
    chart_type: str | None = Form(None), 
    linkQrCode: str | None = Form(None),   
    globe: str | None = Form(None),
    globe_locations: str | None = Form(None),
):
    session_token = request.cookies.get("user_session_token")
    conn = None
    cursor = None
    try:
        values = None
        if globe not in (None, "yes", "no"):
            return {"Status": False, "Error": "Opção de globo inválida."}

        globe_status = globe == "yes"
        globe_locations_value = None
        if globe_status and globe_locations and globe_locations.strip():
            coordinates = [
                coordinate.strip()
                for coordinate in globe_locations.split(",")
            ]
            coordinate_pattern = r"[+-]?(?:\d+(?:\.\d*)?|\.\d+)"
            if (
                len(coordinates) != 2
                or not all(re.fullmatch(coordinate_pattern, value) for value in coordinates)
            ):
                return {
                    "Status": False,
                    "Error": "Localização inválida. Use latitude, longitude (ex.: -23.55, -46.63)."
                }

            latitude, longitude = map(float, coordinates)
            if (
                not math.isfinite(latitude)
                or not math.isfinite(longitude)
                or not -90 <= latitude <= 90
                or not -180 <= longitude <= 180
            ):
                return {
                    "Status": False,
                    "Error": "Latitude deve estar entre -90 e 90 e longitude entre -180 e 180."
                }
            globe_locations_value = f"{latitude:g}, {longitude:g}"

        if chart_value:
            try:
                values = [int(v.strip()) for v in chart_value.split(",")]
                if not all(map(lambda v: v == v and abs(v) != float("inf"), values)):
                    raise ValueError
            except ValueError:
                return {
                    "Status": False,
                    "Error": "Digite apenas nÃºmeros separados por vÃ­rgula."
                }   
        if chart_type and chart_type not in ["bar", "line"]:
            return {
                "Status": False,
                "Error": "Tipo de grÃ¡fico invÃ¡lido. Escolha 'bar' ou 'line'."
            }
        image_url = None
        if image and image.filename:
            image_data = image.file.read()
            upload_result = imgbbUpload(image_data, "post_image", "image/jpeg")
            if upload_result["Status"]:
                image_url = upload_result["Url"]
            else:
                return {"Status": False, "Error": upload_result["Error"]}
        createPostValidation = editProfileValidation(title, description)
        if not createPostValidation["Status"]:
            return createPostValidation

        classification = await asyncio.to_thread(
            identify_post_type,
            title,
            description,
        )
        category = classification.get("type")
        if not classification.get("Status") or category not in ALLOWED_CATEGORIES:
            return {
                "Status": False,
                "Error": classification.get(
                    "Error",
                    "A IA não retornou uma categoria válida para a publicação.",
                ),
            }

        conn, cursor = connect_database()
        cursor.execute(
            """
            WITH post AS (
                INSERT INTO "Posts" (
                    title,
                    description,
                    image_url,
                    session_token,
                    chart_value,
                    chart_type,
                    link_qrcode,
                    globe,
                    globe_locations,
                    category
                )
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                RETURNING session_token
            )
            UPDATE users
            SET posts_quantity = COALESCE(posts_quantity, 0) + 1
            WHERE session_token = (SELECT session_token FROM post)
            RETURNING id;
            """,
            (
                title,
                description,
                image_url,
                session_token,
                values if values else None,
                chart_type if chart_type else None,
                linkQrCode if linkQrCode else None,
                globe_status,
                globe_locations_value,
                category,
            ),
        )

        created_by = cursor.fetchone()
        if not created_by:
            conn.rollback()
            return {"Status": False, "Error": "Post creator not found"}

        conn.commit()
        await notify_user(
            created_by[0],
            f"(Publicação criada!) Você criou uma publicação! {date()}",
        )
        return {"Status": True}
    except Exception as e:
        if conn:
            conn.rollback()
        return {"Status": False, "Error": str(e)}
    finally:
        release_database(conn, cursor, poolPost)

