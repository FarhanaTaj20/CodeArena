
from fastapi import FastAPI
from fastapi.testclient import TestClient

from app.core.dependencies import PaginationDependency

app = FastAPI()


@app.get("/test-pagination")
def test_pagination(pagination: PaginationDependency):
    return {
        "page": pagination.page,
        "page_size": pagination.page_size,
        "offset": pagination.offset,
    }


client = TestClient(app)


def run_tests():
    response = client.get("/test-pagination?page=2&page_size=20")
    print("Valid pagination:", response.status_code)
    print(response.json())

    response = client.get("/test-pagination?page=0")
    print("\nInvalid pagination:", response.status_code)
    print(response.json())


if __name__ == "__main__":
    run_tests()
