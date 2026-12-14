from datetime import datetime

def date():
    dateNow = datetime.now()
    return dateNow.strftime("%H:%M:%S")


