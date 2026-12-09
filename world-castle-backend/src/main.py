from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from routers.location import router as location_router
from routers.user import router as user_router
from routers.travel import router as travel_router
from routers.tour import router as tour_router
from routers.request import router as request_router
from routers.chat_room import router as chat_router


app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_credentials=True,
    allow_headers=["*"]
)

app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

app.include_router(location_router, prefix="/locations")
app.include_router(user_router, prefix="/users")
app.include_router(travel_router, prefix="/travels")
app.include_router(tour_router, prefix="/tours")
app.include_router(request_router, prefix="/requests")
app.include_router(chat_router, prefix="/chat")
# app.include_router(comments_router, prefix="/comments")