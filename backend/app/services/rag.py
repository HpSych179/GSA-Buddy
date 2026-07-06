import os
import sqlite3
import numpy as np
from pypdf import PdfReader
from google import genai
from app.config import GEMINI_API_KEY, is_gemini_available

DB_PATH = os.path.join(os.path.dirname(os.path.dirname(__file__)), "rag.db")

def init_db():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS rag_chunks (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            session_id TEXT,
            chunk_text TEXT,
            page_num INTEGER,
            embedding BLOB
        )
    """)
    conn.commit()
    conn.close()

# Initialize DB on import
init_db()

def chunk_text(text: str, chunk_size: int = 800, overlap: int = 100) -> list[str]:
    chunks = []
    start = 0
    while start < len(text):
        end = start + chunk_size
        chunks.append(text[start:end])
        start += (chunk_size - overlap)
    return chunks

def get_gemini_embedding(text: str) -> list[float]:
    if not is_gemini_available():
        # Generate dummy 768-dim mock vector for SQLite BLOB compatibility
        rng = np.random.default_rng(hash(text) & 0xffffffff)
        return rng.standard_normal(768).tolist()
    
    client = genai.Client(api_key=GEMINI_API_KEY)
    response = client.models.embed_content(
        model="text-embedding-004",
        contents=text
    )
    return response.embeddings[0].values

def index_pdf(file_path: str, session_id: str) -> str:
    """Extracts text from PDF, chunks it, computes embeddings, and stores it in SQLite."""
    reader = PdfReader(file_path)
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    # Clean previous indexes for this session to avoid duplicates
    cursor.execute("DELETE FROM rag_chunks WHERE session_id = ?", (session_id,))
    
    all_text = ""
    for page_idx, page in enumerate(reader.pages):
        page_text = page.extract_text() or ""
        all_text += page_text + "\n"
        
        chunks = chunk_text(page_text)
        for chunk in chunks:
            if not chunk.strip():
                continue
            
            embedding = get_gemini_embedding(chunk)
            # Convert embedding list of floats to binary float32 array BLOB
            emb_blob = np.array(embedding, dtype=np.float32).tobytes()
            
            cursor.execute(
                "INSERT INTO rag_chunks (session_id, chunk_text, page_num, embedding) VALUES (?, ?, ?, ?)",
                (session_id, chunk, page_idx + 1, emb_blob)
            )
            
    conn.commit()
    conn.close()
    return all_text

def cosine_similarity(v1: np.ndarray, v2: np.ndarray) -> float:
    dot_prod = np.dot(v1, v2)
    norm_v1 = np.linalg.norm(v1)
    norm_v2 = np.linalg.norm(v2)
    if norm_v1 == 0 or norm_v2 == 0:
        return 0.0
    return float(dot_prod / (norm_v1 * norm_v2))

def search_chunks(query: str, session_id: str, top_k: int = 3) -> list[dict]:
    """Retrieves top matching text chunks. Uses vector search if Gemini is active, else keyword matching."""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("SELECT id, chunk_text, page_num, embedding FROM rag_chunks WHERE session_id = ?", (session_id,))
    rows = cursor.fetchall()
    conn.close()
    
    if not rows:
        return []
    
    results = []
    
    if is_gemini_available():
        # Active Vector Search
        query_emb = np.array(get_gemini_embedding(query), dtype=np.float32)
        for row_id, text, page_num, emb_bytes in rows:
            chunk_emb = np.frombuffer(emb_bytes, dtype=np.float32)
            sim = cosine_similarity(query_emb, chunk_emb)
            results.append({
                "text": text,
                "page": page_num,
                "score": sim
            })
        # Sort by similarity score descending
        results.sort(key=lambda x: x["score"], reverse=True)
    else:
        # Offline Keyword Matching Fallback
        q_words = [w.lower() for w in query.split() if len(w) > 2]
        for row_id, text, page_num, _ in rows:
            text_lower = text.lower()
            score = sum(1 for w in q_words if w in text_lower)
            results.append({
                "text": text,
                "page": page_num,
                "score": float(score)
            })
        results.sort(key=lambda x: x["score"], reverse=True)
        
    return results[:top_k]
