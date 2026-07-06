import os
from dotenv import load_dotenv

# Load environment variables from .env if present
load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
PORT = int(os.getenv("PORT", 8000))
HOST = os.getenv("HOST", "0.0.0.0")
IS_DEV = os.getenv("NODE_ENV", "development") == "development"

# Helper to check if real Gemini API key is available
def is_gemini_available() -> bool:
    return bool(GEMINI_API_KEY and GEMINI_API_KEY.strip())
