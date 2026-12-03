import json
import os
import re
from pathlib import Path
from typing import Any, List, Optional

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from groq import AsyncGroq
from pydantic import BaseModel
from pymongo import MongoClient

# Load .env linh hoạt từ ai/, thư mục gốc hoặc backend/
BASE_DIR = Path(__file__).resolve().parent
for env_path in [BASE_DIR / ".env", BASE_DIR.parent / ".env", BASE_DIR.parent / "backend" / ".env"]:
    if env_path.exists():
        load_dotenv(dotenv_path=env_path, override=False)

MONGODB_URI = os.getenv("MONGODB_URI", "mongodb://localhost:27017/quanlymuonsach")
GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")

MODELS = [
    "qwen/qwen3.8-27b",
    "openai/gpt-oss-120b",
    "openai/gpt-oss-20b",
    "allam-2-7b",
]
_model_index = 0


def get_rotated_models() -> list[str]:
    """Xoay vòng điểm bắt đầu qua 4 AI cho mỗi lượt chat và giữ danh sách fallback."""
    global _model_index
    start = _model_index % len(MODELS)
    _model_index = (_model_index + 1) % len(MODELS)
    return MODELS[start:] + MODELS[:start]


mongo_client = MongoClient(MONGODB_URI)
db = (
    mongo_client.get_default_database()
    if mongo_client.get_default_database() is not None
    else mongo_client["quanlymuonsach"]
)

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


def search_books(
    keyword: Optional[str] = None,
    category: Optional[str] = None,
    only_available: bool = False,
) -> list[dict[str, Any]]:
    """Truy vấn trực tiếp MongoDB tối đa 8 đầu sách phù hợp."""
    query: dict[str, Any] = {}
    if keyword and keyword.strip():
        safe_kw = re.escape(keyword.strip())
        query["$or"] = [
            {"TenSach": {"$regex": safe_kw, "$options": "i"}},
            {"MaSach": {"$regex": safe_kw, "$options": "i"}},
            {"NguonGocTacGia": {"$regex": safe_kw, "$options": "i"}},
        ]

    if category and category.strip():
        safe_cat = re.escape(category.strip())
        cat_docs = list(db["theloais"].find({"TenTheLoai": {"$regex": safe_cat, "$options": "i"}}, {"_id": 1}))
        if not cat_docs:
            return []
        query["TheLoai"] = {"$in": [c["_id"] for c in cat_docs]}

    if only_available:
        query["SoQuyenKhaDung"] = {"$gt": 0}

    cat_map = {str(c["_id"]): c.get("TenTheLoai", "") for c in db["theloais"].find({}, {"TenTheLoai": 1})}
    cursor = db["saches"].find(
        query,
        {
            "MaSach": 1,
            "TenSach": 1,
            "NguonGocTacGia": 1,
            "TheLoai": 1,
            "SoQuyenKhaDung": 1,
            "AnhBia": 1,
            "MoTa": 1,
        },
    ).limit(8)

    results = []
    for s in cursor:
        results.append(
            {
                "_id": str(s["_id"]),
                "MaSach": s.get("MaSach", ""),
                "TenSach": s.get("TenSach", ""),
                "TacGia": s.get("NguonGocTacGia", ""),
                "TheLoai": cat_map.get(str(s.get("TheLoai", "")), "Tổng hợp"),
                "SoQuyenKhaDung": s.get("SoQuyenKhaDung", 0),
                "AnhBia": s.get("AnhBia", ""),
                "MoTa": (s.get("MoTa") or "")[:180],
            }
        )
    return results


TOOLS = [
    {
        "type": "function",
        "function": {
            "name": "search_books",
            "description": "Tìm kiếm sách trong kho thư viện theo từ khóa (tên sách, mã sách, tác giả), thể loại hoặc tình trạng còn sách.",
            "parameters": {
                "type": "object",
                "properties": {
                    "keyword": {
                        "type": "string",
                        "description": "Từ khóa tìm kiếm tên sách, mã sách hoặc tác giả",
                    },
                    "category": {
                        "type": "string",
                        "description": "Tên thể loại sách (VD: Công nghệ thông tin, Văn học, Kỹ năng sống)",
                    },
                    "only_available": {
                        "type": "boolean",
                        "description": "Chỉ lấy sách còn bản sao sẵn sàng cho mượn",
                    },
                },
            },
        },
    }
]

SYSTEM_PROMPT = """Bạn là Trợ lý Thư viện AI thân thiện, trả lời bằng tiếng Việt.
NỘI QUY THƯ VIỆN:
- Tối đa 3 cuốn sách đang mượn hoặc đặt chỗ cùng lúc.
- Thời hạn mượn: 14 ngày kể từ ngày nhận sách.
- Gia hạn tối đa 2 lần, mỗi lần +7 ngày (không áp dụng nếu đã quá hạn hoặc có người đang chờ).
- Giữ chỗ 48 giờ sau khi thủ thư duyệt phiếu.
- Phạt trả trễ: 5.000đ/ngày. Bồi thường rách nhẹ 20%, hư hỏng nặng 100%, mất sách 120% giá bìa.

Khi người dùng hỏi về sách hoặc muốn mượn sách, hãy gọi tool `search_books` để tra cứu kho sách thực tế.
Sau khi có kết quả (hoặc khi trả lời câu hỏi chung), BẮT BUỘC trả về JSON hợp lệ theo cấu trúc:
{
  "reply": "Câu trả lời tự nhiên, ngắn gọn, chính xác bằng tiếng Việt",
  "books": [
    { "_id": "...", "TenSach": "...", "AnhBia": "...", "SoQuyenKhaDung": 2 }
  ],
  "borrowAction": {
    "shouldBorrow": false,
    "bookId": null,
    "bookTitle": null
  }
}
Quy tắc:
- Khi nhắc đến hoặc gợi ý bất kỳ sách nào từ kết quả `search_books`, đưa sách đó vào mảng "books".
- Nếu người dùng có ý định mượn một cuốn sách cụ thể, đặt "shouldBorrow": true, "bookId": "<_id>", "bookTitle": "<TenSach>".
"""


def parse_ai_json(raw: str) -> dict[str, Any]:
    """Loại bỏ thẻ <think> (nếu có) và markdown ```json trước khi parse."""
    clean = re.sub(r"<think>[\s\S]*?</think>", "", raw or "").strip()
    clean = re.sub(r"^```(?:json)?\s*|\s*```$", "", clean).strip()
    try:
        return json.loads(clean)
    except json.JSONDecodeError:
        return {
            "reply": clean or "Xin lỗi, tôi chưa hiểu yêu cầu của bạn.",
            "books": [],
            "borrowAction": {"shouldBorrow": False, "bookId": None, "bookTitle": None},
        }


@app.post("/chat")
async def chat(req: ChatRequest):
    if not GROQ_API_KEY:
        return {
            "reply": "Hệ thống AI chưa được cấu hình GROQ_API_KEY. Vui lòng kiểm tra file .env.",
            "books": [],
            "borrowAction": {"shouldBorrow": False, "bookId": None, "bookTitle": None},
        }

    base_messages: list[dict[str, Any]] = [{"role": "system", "content": SYSTEM_PROMPT}]
    for h in req.history[-6:]:
        role = h.get("role")
        content = h.get("content")
        if role in ("user", "assistant") and content:
            base_messages.append({"role": role, "content": content})
    base_messages.append({"role": "user", "content": req.message})

    client = AsyncGroq(api_key=GROQ_API_KEY)
    candidate_models = get_rotated_models()
    last_error: Optional[Exception] = None

    for model_name in candidate_models:
        messages = [dict(m) for m in base_messages]
        try:
            response = await client.chat.completions.create(
                model=model_name,
                messages=messages,
                tools=TOOLS,
                tool_choice="auto",
                temperature=0.3,
            )

            msg = response.choices[0].message
            if msg.tool_calls:
                messages.append(
                    {
                        "role": "assistant",
                        "content": msg.content or "",
                        "tool_calls": [
                            {
                                "id": tc.id,
                                "type": "function",
                                "function": {
                                    "name": tc.function.name,
                                    "arguments": tc.function.arguments,
                                },
                            }
                            for tc in msg.tool_calls
                        ],
                    }
                )
                for tc in msg.tool_calls:
                    if tc.function.name == "search_books":
                        args = json.loads(tc.function.arguments or "{}")
                        found = search_books(
                            keyword=args.get("keyword"),
                            category=args.get("category"),
                            only_available=bool(args.get("only_available", False)),
                        )
                        messages.append(
                            {
                                "role": "tool",
                                "tool_call_id": tc.id,
                                "content": json.dumps(found, ensure_ascii=False),
                            }
                        )

                final_resp = await client.chat.completions.create(
                    model=model_name,
                    messages=messages,
                    response_format={"type": "json_object"},
                    temperature=0.3,
                )
                raw = final_resp.choices[0].message.content or "{}"
            else:
                raw = msg.content or "{}"

            data = parse_ai_json(raw)
            reply = data.get("reply", "Xin lỗi, tôi chưa hiểu yêu cầu của bạn.")
            books = data.get("books", [])
            borrow_action = data.get("borrowAction") or {"shouldBorrow": False, "bookId": None, "bookTitle": None}

            if borrow_action.get("shouldBorrow") and not req.token:
                reply += "\n\n(Bạn vui lòng đăng nhập tài khoản Độc giả để thực hiện đặt mượn sách nhé!)"

            return {"reply": reply, "books": books, "borrowAction": borrow_action}

        except Exception as e:
            last_error = e
            continue

    return {
        "reply": f"Xin lỗi, cả 4 trợ lý AI hiện đều bận hoặc gặp sự cố kết nối: {str(last_error)}",
        "books": [],
        "borrowAction": {"shouldBorrow": False, "bookId": None, "bookTitle": None},
    }


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=8000)