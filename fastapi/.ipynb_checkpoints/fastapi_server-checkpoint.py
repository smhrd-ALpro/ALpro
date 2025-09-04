from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()


origins = [
    "http://localhost:8087",         # Spring Boot 기본 주소
    "http://localhost:8087/web",     # Spring Boot context path 포함
    "http://localhost:3000",         # 만약 React도 직접 FastAPI 부른다면
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_methods=["*"],
    allow_headers=["*"],
    allow_credentials=True,
)


@app.post("/predict")
async def predict(request: Request):
    data = await request.json()
    print("받은 데이터:", data)
    message = data.get("message", "메시지 없음")
    return {
        "response": f"FastAPI 응답 완료! 받은 메시지: {message}"
    }

