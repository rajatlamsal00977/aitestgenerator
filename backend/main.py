from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from config import settings
from routes import generate as generate_routes
from routes import health as health_routes
from routes import history as history_routes
from routes import script as script_routes
from routes import validate as validate_routes


@asynccontextmanager
async def lifespan(app: FastAPI):
    yield


def create_app() -> FastAPI:
    app = FastAPI(title="AI QA Test Case Generator API", lifespan=lifespan)
    origins = [o.strip() for o in settings.cors_origins.split(",") if o.strip()]
    app.add_middleware(
        CORSMiddleware,
        allow_origins=origins or ["http://localhost:3000"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    app.include_router(health_routes.router)
    app.include_router(generate_routes.router)
    app.include_router(history_routes.router)
    app.include_router(script_routes.router)
    app.include_router(validate_routes.router)
    return app


app = create_app()
