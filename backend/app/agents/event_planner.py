from typing import List, Optional
from pydantic import BaseModel, Field
from google.adk.agents import LlmAgent
from app.config import is_gemini_available

class AgendaItem(BaseModel):
    time: str = Field(description="Time slot, e.g., 02:00 PM - 02:15 PM")
    item: str = Field(description="Activity details or session title")

class TeamMember(BaseModel):
    role: str = Field(description="Role of the member, e.g., Speaker, Tech support")
    name: str = Field(description="Assigned core member name or placeholder")

class VenueItem(BaseModel):
    item: str = Field(description="Equipment or room requirement")
    checked: bool = Field(default=False, description="Initial check status")

class SuccessMetrics(BaseModel):
    registrations: int = Field(description="Target RSVP registrations count")
    attendance: str = Field(description="Target attendance description")
    averageFeedbackScore: str = Field(description="Target satisfaction score")

class EventPlanOutput(BaseModel):
    concept: str = Field(description="Event theme and description")
    agenda: List[AgendaItem] = Field(description="Hour-by-hour event schedule")
    timeline: str = Field(description="Preparation roadmap phases")
    resources: List[str] = Field(description="Required resources like repos, swags, keys")
    teamAllocation: List[TeamMember] = Field(description="Key tasks assigned to core members")
    budget: str = Field(description="Estimated budget and requirements")
    risks: str = Field(description="Key risks and their mitigation actions")
    permissions: str = Field(description="Venue permissions or approvals required")
    venueChecklist: List[VenueItem] = Field(description="Setup checklist")
    successMetrics: SuccessMetrics = Field(description="Event success goals")

EVENT_PLANNER_INSTRUCTIONS = """
You are the GSA Event Planner Agent. Your job is to generate a comprehensive, highly structured event plan for the selected task.

Given a task title and description, you will plan out:
1. Event concept (e.g. hands-on tutorial, hackathon, tech talk).
2. Agenda: A chronological breakdown of the event.
3. Timeline: Key milestones leading up to the event day.
4. Resources needed (e.g., Gemini API keys, laptops, projector).
5. Team allocation: Roles and responsibilities (e.g. Lead Speaker, Assistant, Logistics).
6. Budget needed.
7. Risks and mitigations.
8. Permissions needed from university.
9. Venue checklist items.
10. Target success metrics.

Produce output matching the EventPlanOutput schema.
"""

def create_event_planner_agent() -> Optional[LlmAgent]:
    if not is_gemini_available():
        return None
        
    return LlmAgent(
        name="EventPlannerAgent",
        description="Generates agendas, budgets, and logistics checklists for ambassador workshops.",
        instruction=EVENT_PLANNER_INSTRUCTIONS,
        model="gemini-2.5-flash",
        output_schema=EventPlanOutput,
        output_key="event_plan"
    )
