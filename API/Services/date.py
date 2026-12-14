from datetime import datetime
from zoneinfo import ZoneInfo

def date():
    dateNow = datetime.now(ZoneInfo("America/Sao_Paulo"))
    return dateNow.strftime("%H:%M:%S")


