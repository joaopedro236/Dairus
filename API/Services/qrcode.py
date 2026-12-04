import qrcode
import io
import base64
def get_qrcode(link):
    try:
        img = qrcode.make(str(link))
        buffer = io.BytesIO()
        img.save(buffer, format="PNG")
        img_base64 = base64.b64encode(buffer.getvalue()).decode("utf-8")
        
        return {"Status": True, "Qrcode": f"data:image/png;base64,{img_base64}"}
    except Exception as e:
        return {"Status": False, 'Error': str(e)}   
