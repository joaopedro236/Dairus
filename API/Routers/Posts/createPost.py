from fastapi import APIRouter, File, Form, Form, File, UploadFile, UploadFile, Request

from Services.imgbb import imgbbUpload
from Database.Conn.posts import connect_database, poolPost
from Database.Conn.release_database import release_database
from Validation.editProfileValidation import editProfileValidation
router = APIRouter()


@router.post("/createPost")
def create_post(
    request: Request,
    title: str = Form(...),
    description: str = Form(...),
    image: UploadFile = File(None),
    chart_value: str | None = Form(None),
    chart_type: str | None = Form(None), 
    linkQrCode: str | None = Form(None),   
):
    session_token = request.cookies.get("user_session_token")
    try:
        conn, cursor = connect_database()
        values = None
            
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
                    link_qrcode
                )
                VALUES (%s, %s, %s, %s, %s, %s, %s)
                RETURNING session_token
            )
            UPDATE users
            SET posts_quantity = COALESCE(posts_quantity, 0) + 1
            WHERE session_token = (SELECT session_token FROM post);
            """,
            (title, description, image_url, session_token, values if values else None, chart_type if chart_type else None, linkQrCode if linkQrCode else None),
        )

        conn.commit()
        return {"Status": True}
    except Exception as e:
        conn.rollback()
        return {"Status": False, "Error": str(e)}
    finally:
        release_database(conn, cursor, poolPost)

