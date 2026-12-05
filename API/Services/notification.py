import requests
import os
from dotenv import load_dotenv
load_dotenv(encoding="utf-8")

ONESIGNAL_APP_ID = os.getenv("ONESIGNAL_APP_ID")
ONESIGNAL_API_KEY = os.getenv("ONESIGNAL_API_KEY")


def notification(message,user_id):
    try:
        api_key = (ONESIGNAL_API_KEY or "").strip()
        if api_key.lower().startswith("key "):
            api_key = api_key[4:].strip()

        response = requests.post(
            "https://api.onesignal.com/notifications",
            headers={
                "Authorization": f"Key {api_key}",
                "Content-Type": "application/json"
            },
            json={
                "app_id": ONESIGNAL_APP_ID,
                "include_aliases": {
                        "external_id": [f"dairus_user_{user_id}"]
                    },
                    "target_channel": "push",
                "headings": {"en": "Dairus", "pt": "Dairus"},
                "contents": {"en": message, "pt": message}
            }
        )

        if not response.ok:
            return {
                "Status": False,
                "HTTPStatus": response.status_code,
                "Error": response.text
            }

        return {'Status': True, 'Response': response.json()}
    except requests.RequestException as e:
        return {"Status": False, 'Error': str(e)}