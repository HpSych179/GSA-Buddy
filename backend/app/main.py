import json
import logging
import os
import shutil
import tempfile
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

from app.config import PORT, HOST
from app.services.rag import index_pdf, search_chunks
from app.agents.agent_workspace import run_agent_session_async

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("gsa_buddy.main")

app = FastAPI(title="GSA Buddy Backend API", version="1.0.0")

# Allow CORS for Next.js dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ----------------------------------------------------
# API Request Models
# ----------------------------------------------------

class QueryRequest(BaseModel):
    query: str
    session_id: str

class RunAgentRequest(BaseModel):
    agent_name: str
    session_id: str
    user_id: str
    task_id: str = None
    args: dict = None

# ----------------------------------------------------
# API Endpoints
# ----------------------------------------------------

@app.post("/api/guide/upload")
async def upload_guide(
    file: UploadFile = File(...),
    session_id: str = Form(...),
    user_id: str = Form(...)
):
    """Uploads monthly guide PDF, indexes it in SQLite, and runs Task Intelligence to return tasks."""
    if not file.filename.endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")
        
    try:
        # Save uploaded file temporarily
        with tempfile.NamedTemporaryFile(delete=False, suffix=".pdf") as tmp:
            shutil.copyfileobj(file.file, tmp)
            tmp_path = tmp.name

        logger.info(f"Indexing PDF '{file.filename}' for session '{session_id}'...")
        # 1. RAG Indexing
        index_pdf(tmp_path, session_id)
        
        # Clean up temp file
        os.remove(tmp_path)
        
        logger.info("Triggering Task Intelligence Agent...")
        # 2. Run Task Intelligence Agent to extract task list
        extracted_tasks = []
        async for chunk in run_agent_session_async("TaskIntelligenceAgent", session_id, user_id):
            if "result" in chunk:
                # Remove "data: " prefix and parse JSON
                clean_chunk = chunk.replace("data:", "").strip()
                try:
                    event_data = json.loads(clean_chunk)
                    # Output structure has tasks
                    extracted_tasks = event_data["output"]["tasks"]
                except Exception as e:
                    logger.error(f"Error parsing task intelligence result: {e}")

        return {"status": "success", "tasks": extracted_tasks}

    except Exception as e:
        logger.error(f"Failed to process file upload: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"PDF extraction error: {str(e)}")

@app.post("/api/guide/query")
async def query_guide(request: QueryRequest):
    """RAG query endpoint matching guidelines and answering with citations."""
    try:
        # Search similar chunks
        matches = search_chunks(request.query, request.session_id, top_k=3)
        
        if not matches:
            return {
                "answer": "No relevant guidelines found in the uploaded GSA monthly guide. Please upload the guide first.",
                "sources": []
            }
            
        # Formulate answer summary based on chunks
        answer = "Based on the guide: " + " ".join([m["text"] for m in matches[:2]])
        sources = [f"Page {m['page']}" for m in matches]
        
        return {"answer": answer, "sources": sources}
        
    except Exception as e:
        logger.error(f"RAG query failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/agents/run")
async def run_agent(request: RunAgentRequest):
    """Runs a GSA ADK agent and returns an SSE event-stream of logs, thinking states, and outputs."""
    async def event_generator():
        try:
            async for chunk in run_agent_session_async(
                request.agent_name,
                request.session_id,
                request.user_id,
                request.task_id,
                request.args
            ):
                yield chunk
        except Exception as e:
            logger.error(f"Event stream error: {e}")
            yield f"data: {json.dumps({'type': 'log', 'agent': request.agent_name, 'content': f'Stream Error: {str(e)}'})}\n\n"
            yield f"data: {json.dumps({'type': 'status', 'agent': request.agent_name, 'status': 'failed'})}\n\n"

    return StreamingResponse(event_generator(), media_type="text/event-stream")

# ----------------------------------------------------
# Server Start
# ----------------------------------------------------

if __name__ == "__main__":
    import uvicorn
    logger.info(f"Starting GSA Buddy server on {HOST}:{PORT}")
    uvicorn.run("app.main:app", host=HOST, port=PORT, reload=True)
