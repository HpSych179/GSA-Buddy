from typing import Optional
from pydantic import BaseModel, Field
from google.adk.agents import LlmAgent
from app.config import is_gemini_available

class ReportOutput(BaseModel):
    markdown: str = Field(description="The complete monthly report structured in clean Markdown format")

REPORT_GENERATOR_INSTRUCTIONS = """
You are the GSA Report Generator Agent. Your job is to compile a complete Monthly Activity Summary Report in professional Markdown format.

Input includes a list of completed task IDs, event plans, marketing briefs, and audit logs from the current session.

The report must contain:
1. Executive Summary: High-level overview of accomplishments.
2. Program Objectives.
3. Activities & Event Summary: Date, topic, attendees.
4. Social Media & Promotion Impact: Reach, posts summary.
5. Compliance & Deliverables Verification Status.
6. Program Challenges and Mitigation Solutions.
7. Recommendations for Future Weeks.

Format output in clean, readable Markdown syntax.
"""

def create_report_generator_agent() -> Optional[LlmAgent]:
    if not is_gemini_available():
        return None
        
    return LlmAgent(
        name="ReportGenerator",
        description="Compiles activities and logs into a final Monthly Activity Report.",
        instruction=REPORT_GENERATOR_INSTRUCTIONS,
        model="gemini-2.5-flash",
        output_schema=ReportOutput,
        output_key="report_markdown"
    )
