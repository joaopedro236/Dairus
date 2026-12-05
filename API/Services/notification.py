import requests
import os
from dotenv import load_dotenv
load_dotenv(encoding="utf-8")

ONESIGNAL_APP_ID = os.getenv("ONESIGNAL_APP_ID")
ONESIGNAL_API_KEY = os.getenv("ONESIGNAL_API_KEY")
def notification(message,user_id):
    try:
        response = requests.post(
            "https://api.onesignal.com/notifications",
            headers={
                "Authorization": f"Key {ONESIGNAL_API_KEY}",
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

        response.raise_for_status()
        return {'Status': True, 'Response': response.json()}
    except Exception as e:
        return {"Status": False, 'Error': str(e)}