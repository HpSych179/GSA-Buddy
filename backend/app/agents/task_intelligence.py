from typing import List, Optional
from pydantic import BaseModel, Field
from google.adk.agents import LlmAgent
from app.config import is_gemini_available

# Pydantic Output Schema for Structured Task Extraction
class TaskItem(BaseModel):
    id: str = Field(description="Unique identifier for the task, e.g., task-1, task-2")
    title: str = Field(description="Concise, action-oriented title of the task")
    description: str = Field(description="Detailed explanation of what the task involves")
    deadline: str = Field(description="The deadline date in YYYY-MM-DD format (or estimated end of month)")
    priority: str = Field(description="Task priority: High, Medium, or Low")
    deliverables: List[str] = Field(description="Specific deliverables required to complete the task (e.g. attendee counts, links, photos)")

class TasksOutput(BaseModel):
    tasks: List[TaskItem]

# System Instructions
TASK_INTELLIGENCE_INSTRUCTIONS = """
You are the GSA Task Intelligence Agent. Your job is to analyze the text content of the uploaded Google Student Ambassador Monthly Guide and extract all actionable tasks.

For each task, you must identify:
1. A unique ID (e.g., task-1, task-2).
2. A clear title (e.g. 'Host Gemini API Workshop').
3. A description summarizing the event or campaign requirements.
4. The deadline in YYYY-MM-DD format based on the guide's monthly timeline.
5. The priority based on whether the guide marks it as mandatory, optional, or time-sensitive.
6. A list of expected deliverables (such as RSVP list, photos, event report, or social media links).

Provide the output in structured JSON matching the output schema.
"""

def create_task_intelligence_agent() -> Optional[LlmAgent]:
    if not is_gemini_available():
        return None
        
    return LlmAgent(
        name="TaskIntelligenceAgent",
        description="Extracts monthly tasks and deadlines from the ambassador guide.",
        instruction=TASK_INTELLIGENCE_INSTRUCTIONS,
        model="gemini-2.5-flash",
        output_schema=TasksOutput,
        output_key="tasks"
    )
