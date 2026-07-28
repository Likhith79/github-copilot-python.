import pytest

from sudoku import create_app as create_flask_app


@pytest.fixture
def app():
    return create_flask_app()


@pytest.fixture
def client(app):
    return app.test_client()
