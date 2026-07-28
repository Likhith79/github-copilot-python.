from pathlib import Path
from flask import Flask

from .routes import register_routes

CURRENT = {"puzzle": None, "solution": None}

BASE_DIR = Path(__file__).resolve().parent.parent


def create_app():
    app = Flask(
        __name__,
        template_folder=str(BASE_DIR / "templates"),
        static_folder=str(BASE_DIR / "static"),
    )
    register_routes(app, CURRENT)
    return app