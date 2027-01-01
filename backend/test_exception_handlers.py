
from fastapi import FastAPI
from fastapi.testclient import TestClient

from app.core.exceptions import (
    register_exception_handlers,
    ResourceNotFoundException,
    ValidationException,
)

app = FastAPI()

register_exception_handlers(app)


@app.get("/test-404")
def test_not_found():
    raise ResourceNotFoundException("Problem not found")


@app.get("/test-422")
def test_validation():
    raise ValidationException(
        message="Invalid input",
        details={"field": "title"},
    )


client = TestClient(app)


def run_tests():
    response_404 = client.get("/test-404")

    print("404 response:", response_404.status_code)
    print(response_404.json())

    response_422 = client.get("/test-422")

    print("\n422 response:", response_422.status_code)
    print(response_422.json())


if __name__ == "__main__":
    run_tests()
