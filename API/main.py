from fastapi import FastAPI, Request
from Routers.Users.createAccount import router as createAccount
from Database.Database.users import database as db_user
from Routers.Users.createAccountGoogle import router as createAccountGoogle
from Routers.Users.Login import router as login
from Routers.Users.checkUser import router as checkUser
from Routers.Users.getUser import router as getUser
from Middlewares.AuthMiddleware import AuthMiddleware
from fastapi.responses import JSONResponse
from Database.Database.posts import database as db_post
from Database.Database.chat import database as db_chat
from Routers.routerTest import router as routerTest
import time
from collections import defaultdict
import os
from dotenv import load_dotenv
from Routers.Posts.createPost import router as createPost
from Routers.Users.editProfile import router as editProfile
from Routers.Posts.getPosts import router as getPosts
from Routers.Posts.addLike import router as addLike
from Routers.Posts.deslike import router as deslike
from Routers.Users.getLikedPosts import router as getLikedPosts
from Routers.Posts.addView import router as addView
from Routers.Posts.createComment import router as createComment
from Routers.Users.logout import router as logout
from Routers.Users.getProfiles import router as getProfiles
from Routers.Users.followProfile import router as followProfile
from Routers.Users.addReposted import router as addReposted
from Routers.Users.activeUser import router as activeUser
from Routers.Users.chat import router as chat
from Routers.Users.notificationCenter import router as notificationCenter
app = FastAPI()

from fastapi.middleware.cors import CORSMiddleware

load_dotenv()


requests_by_ip = defaultdict(list)


@app.middleware("http")
async def rate_limit_middleware(request: Request, call_next):
    ip = request.client.host
    now = time.time()

    requests_by_ip[ip] = [t for t in requests_by_ip[ip] if now - t < 1]

    if len(requests_by_ip[ip]) >= 30:
        return JSONResponse(
            status_code=429,
            content={"message": "Limit of 30 requests/second exceeded"},
        )

    requests_by_ip[ip].append(now)

    return await call_next(request)


raw_urls = os.getenv("FRONTEND_URLS")
origins = [u.strip() for u in raw_urls.split(",")] if raw_urls else []

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["Set-Cookie"],
)

app.middleware("http")(AuthMiddleware)
app.include_router(createAccount)
app.include_router(createAccountGoogle)
app.include_router(login)
app.include_router(checkUser)
app.include_router(getUser)
app.include_router(routerTest)
app.include_router(createPost)
app.include_router(editProfile)
app.include_router(getPosts)
app.include_router(addLike)
app.include_router(deslike)
app.include_router(getLikedPosts)
app.include_router(addView)
app.include_router(createComment)
app.include_router(logout)
app.include_router(getProfiles)
app.include_router(followProfile)
app.include_router(addReposted)
app.include_router(activeUser)
app.include_router(chat)
app.include_router(notificationCenter)

@app.on_event("startup")
def startup():
    db_user()
    db_post()
    db_chat()

