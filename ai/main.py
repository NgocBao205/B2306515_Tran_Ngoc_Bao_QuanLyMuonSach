import json
import os
import re
import threading
from pathlib import Path
from typing import Any, List, Optional

import requests
from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from groq import Groq
from pydantic import BaseModel
from pymongo import MongoClient

# Load .env linh hoạt từ ai/, thư mục gốc hoặc backend/
BASE_DIR = Path(__file__).resolve().parent
for env_path in [BASE_DIR / ".env", BASE_DIR.parent / ".env", BASE_DIR.parent / "backend" / ".env"]:
    if env_path.exists():
        load_dotenv(dotenv_path=env_path, override=False)

MONGODB_URI = os.getenv("MONGODB_URI", "mongodb://localhost:27017/quanlymuonsach")
GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")
BACKEND_URL = os.getenv("BACKEND_URL", "http://localhost:5000/api")

# Danh sách 4 model xoay vòng (Round-Robin)
GROQ_MODELS = [
    "qwen/qwen3.8-27b",
    "openai/gpt-oss-120b",
    "openai/gpt-oss-20b",
    "allam-2-7b",
]
_model_lock = threading.Lock()
_model_index = 0


def get_next_model() -> str:
    """Lấy model tiếp theo theo cơ chế xoay vòng (an toàn đa luồng)."""
    global _model_index
    with _model_lock:
        model = GROQ_MODELS[_model_index % len(GROQ_MODELS)]
        _model_index += 1
        return model


mongo_client = MongoClient(MONGODB_URI)
db = mongo_client.get_default_database() if mongo_client.get_default_database() is not None else mongo_client["quanlymuonsach"]

app = FastAPI(title="Library AI Assistant")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ChatRequest(BaseModel):
    message: str
    history: List[dict[str, Any]] = []
    userId: Optional[str] = None
    token: Optional[str] = None


def get_books_context() -> list[dict[str, Any]]:
    categories = {str(c["_id"]): c.get("TenTheLoai", "") for c in db["theloais"].find({}, {"TenTheLoai": 1})}
    books = []
    for s in db["saches"].find({}, {
        "MaSach": 1, "TenSach": 1, "NguonGocTacGia": 1,
        "TheLoai": 1, "SoQuyenKhaDung": 1, "AnhBia": 1, "MoTa": 1
    }):
        books.append({
            "_id": str(s["_id"]),
            "MaSach": s.get("MaSach", ""),
            "TenSach": s.get("TenSach", ""),
            "TacGia": s.get("NguonGocTacGia", ""),
            "TheLoai": categories.get(str(s.get("TheLoai", "")), "Tổng hợp"),
            "SoQuyenKhaDung": s.get("SoQuyenKhaDung", 0),
            "AnhBia": s.get("AnhBia", ""),
            "MoTa": (s.get("MoTa") or "")[:180],
        })
    return books


@app.post("/chat")
def chat(req: ChatRequest):
    if not GROQ_API_KEY:
        return {
            "reply": "Hệ thống AI chưa được cấu hình GROQ_API_KEY. Vui lòng kiểm tra file .env.",
            "books": [],
            "borrowAction": {"shouldBorrow": False, "bookId": None, "bookTitle": None},
        }

    books_catalog = get_books_context()
    system_prompt = f"""Bạn là Trợ lý Thư viện AI thân thiện, trả lời bằng tiếng Việt.
NỘI QUY THƯ VIỆN:
- Tối đa 3 cuốn sách đang mượn hoặc đặt chỗ cùng lúc.
- Thời hạn mượn: 14 ngày kể từ ngày nhận sách.
- Gia hạn tối đa 2 lần, mỗi lần +7 ngày (không áp dụng nếu đã quá hạn hoặc có người đang chờ).
- Giữ chỗ 48 giờ sau khi thủ thư duyệt phiếu.
- Phạt trả trễ: 5.000đ/ngày. Bồi thường rách nhẹ 20%, hư hỏng nặng 100%, mất sách 120% giá bìa.

DANH MỤC SÁCH HIỆN CÓ TRONG KHO (JSON):
{json.dumps(books_catalog, ensure_ascii=False)}

YÊU CẦU ĐẦU RA (BẮT BUỘC TRẢ VỀ JSON HỢP LỆ):
{{
  "reply": "Câu trả lời tự nhiên, ngắn gọn, chính xác bằng tiếng Việt",
  "books": [
    {{ "_id": "...", "TenSach": "...", "AnhBia": "...", "SoQuyenKhaDung": 2 }}
  ],
  "borrowAction": {{
    "shouldBorrow": false,
    "bookId": null,
    "bookTitle": null
  }}
}}
Quy tắc:
- Khi nhắc đến hoặc gợi ý bất kỳ sách nào có trong danh mục, đưa sách đó vào mảng "books" (đúng _id, TenSach, AnhBia, SoQuyenKhaDung).
- Nếu người dùng có ý định mượn một cuốn sách cụ thể (VD: "Cho tôi mượn cuốn Clean Code"), đặt "shouldBorrow": true, "bookId": "<_id>", "bookTitle": "<TenSach>".
"""

    messages = [{"role": "system", "content": system_prompt}]
    for h in req.history[-6:]:
        role = h.get("role")
        content = h.get("content")
        if role in ("user", "assistant") and content:
            messages.append({"role": role, "content": content})
    messages.append({"role": "user", "content": req.message})

    client = Groq(api_key=GROQ_API_KEY)

    # Xác định model bắt đầu cho lượt này và sắp xếp thứ tự dự phòng
    start_model = get_next_model()
    start_idx = GROQ_MODELS.index(start_model)
    ordered_models = GROQ_MODELS[start_idx:] + GROQ_MODELS[:start_idx]

    last_error = None
    for current_model in ordered_models:
        try:
            completion = client.chat.completions.create(
                model=current_model,
                messages=messages,
                response_format={"type": "json_object"},
                temperature=0.3,
            )
            raw = completion.choices[0].message.content or "{}"
            # Loại bỏ block suy luận (nếu model Qwen sinh ra) trước khi parse JSON
            raw = re.sub(r"<think>.*?</think>", "", raw, flags=re.DOTALL).strip()
            data = json.loads(raw)

            reply = data.get("reply", "Xin lỗi, tôi chưa hiểu yêu cầu của bạn.")
            books = data.get("books", [])
            borrow_action = data.get("borrowAction") or {"shouldBorrow": False, "bookId": None, "bookTitle": None}

            if borrow_action.get("shouldBorrow") and not req.token:
                reply += "\n\n(Bạn vui lòng đăng nhập tài khoản Độc giả để thực hiện đặt mượn sách nhé!)"

            return {
                "reply": reply,
                "books": books,
                "borrowAction": borrow_action,
                "model": current_model,  # Có thể xóa dòng này nếu frontend không cần biết model nào đã trả lời
            }
        except Exception as e:
            last_error = e
            continue

    return {
        "reply": f"Xin lỗi, trợ lý AI đang gặp sự cố kết nối: {str(last_error)}",
        "books": [],
        "borrowAction": {"shouldBorrow": False, "bookId": None, "bookTitle": None},
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)