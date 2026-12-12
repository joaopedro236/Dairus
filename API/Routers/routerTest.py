from fastapi import APIRouter

router = APIRouter()


@router.get("/")
@router.head("/")
def routerTest():
    return {"Status": True}

