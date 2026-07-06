from typing import List, Optional
from pydantic import BaseModel, Field
from google.adk.agents import LlmAgent
from app.config import is_gemini_available

class ChecklistItem(BaseModel):
    id: str = Field(description="Checklist ID, e.g. v1, v2")
    label: str = Field(description="Deliverable label")
    checked: bool = Field(description="Whether the deliverable is validated")
    details: str = Field(description="Audit message (success confirmation or details of what is missing)")

class ValidationOutput(BaseModel):
    checklist: List[ChecklistItem] = Field(description="Compliance checklists")
    progress: int = Field(description="Overall verification percentage (0-100)")
    isPassed: bool = Field(description="Whether all core deliverables are verified")

SUBMISSION_VALIDATOR_INSTRUCTIONS = """
You are the GSA Submission Validator Agent. Your job is to audit GSA event uploads and receipts against program guidelines before they are submitted.

Input:
- photoCount: Number of photos uploaded
- hasSheet: Whether attendee sheet CSV is present
- hasSocialLink: Whether social announcement URL is present
- socialLink: The link string

Guidelines:
1. Minimum of 3 photos showing speaker AND audience.
2. Registration sheet (attendance proof) must be present.
3. Social media announcement must be published and have a valid link.

Generate a compliance checklist auditing these inputs, compute the progress percentage, and mark whether the audit is passed.
"""

def create_submission_validator_agent() -> Optional[LlmAgent]:
    if not is_gemini_available():
        return None
        
    return LlmAgent(
        name="SubmissionValidator",
        description="Audits uploaded event photos, registration sheets, and social links.",
        instruction=SUBMISSION_VALIDATOR_INSTRUCTIONS,
        model="gemini-2.5-flash",
        output_schema=ValidationOutput,
        output_key="validation"
    )
