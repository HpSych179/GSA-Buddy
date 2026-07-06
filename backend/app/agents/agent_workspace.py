import asyncio
import json
import logging
from typing import AsyncGenerator
from google.genai import types
from google.adk.runners import InMemoryRunner

from app.config import is_gemini_available
from app.services.rag import search_chunks

# Import agent factories
from app.agents.task_intelligence import create_task_intelligence_agent
from app.agents.event_planner import create_event_planner_agent
from app.agents.marketing import create_marketing_agent
from app.agents.reel_creator import create_reel_creator_agent
from app.agents.submission_validator import create_submission_validator_agent
from app.agents.report_generator import create_report_generator_agent

logger = logging.getLogger("gsa_buddy.agent_workspace")

# ----------------------------------------------------
# Real ADK Agent Execution
# ----------------------------------------------------

async def execute_adk_agent(
    agent_name: str,
    session_id: str,
    user_id: str,
    task_id: str = None,
    args: dict = None
) -> AsyncGenerator[str, None]:
    """Runs a real Google ADK Agent and streams progress, logs, and structured outputs."""
    args = args or {}
    
    # 1. Create the appropriate agent instance
    agent = None
    if agent_name == "TaskIntelligenceAgent":
        agent = create_task_intelligence_agent()
    elif agent_name == "EventPlannerAgent":
        agent = create_event_planner_agent()
    elif agent_name == "MarketingAgent":
        agent = create_marketing_agent()
    elif agent_name == "ReelCreatorAgent":
        agent = create_reel_creator_agent()
    elif agent_name == "SubmissionValidator":
        agent = create_submission_validator_agent()
    elif agent_name == "ReportGenerator":
        agent = create_report_generator_agent()
        
    if not agent:
        yield f"data: {json.dumps({'type': 'status', 'agent': agent_name, 'status': 'failed'})}\n\n"
        yield f"data: {json.dumps({'type': 'log', 'agent': agent_name, 'content': 'Failed to instantiate agent.'})}\n\n"
        return

    yield f"data: {json.dumps({'type': 'status', 'agent': agent_name, 'status': 'running'})}\n\n"
    yield f"data: {json.dumps({'type': 'log', 'agent': agent_name, 'content': f'Instantiated {agent_name} successfully.'})}\n\n"

    # 2. Fetch context from RAG if available
    context_str = ""
    query_terms = task_id or agent_name
    chunks = search_chunks(query_terms, session_id, top_k=3)
    if chunks:
        context_str = "\n\nRelevant guidelines from monthly guide:\n" + "\n".join(
            [f"[Page {c['page']}] {c['text']}" for c in chunks]
        )
        yield f"data: {json.dumps({'type': 'log', 'agent': agent_name, 'content': 'Injected relevant GSA Guide context snippets into prompt.'})}\n\n"

    # 3. Construct user prompt
    prompt = f"Perform task details for context: {query_terms}."
    if args:
        prompt += f"\nAdditional parameters: {json.dumps(args)}"
    if context_str:
        prompt += context_str

    # 4. Initialize Runner and start session
    runner = InMemoryRunner(agent=agent)
    msg = types.Content(
        role="user",
        parts=[types.Part.from_text(text=prompt)]
    )

    try:
        async for event in runner.run_async(
            user_id=user_id,
            session_id=session_id,
            new_message=msg
        ):
            # Stream logs (excluding model-internal thought/reasoning parts)
            if event.content and event.content.parts:
                for part in event.content.parts:
                    if getattr(part, 'thought', False):
                        # Filter out internal thoughts
                        continue
                    if part.text:
                        # Stream token output as chunks of user-facing reasoning logs
                        yield f"data: {json.dumps({'type': 'log', 'agent': agent_name, 'content': part.text})}\n\n"

            # Parse final structured output delta
            if event.actions and event.actions.state_delta:
                output_key = getattr(agent, 'output_key', None)
                if output_key and output_key in event.actions.state_delta:
                    result_data = event.actions.state_delta[output_key]
                    yield f"data: {json.dumps({'type': 'result', 'agent': agent_name, 'output': result_data})}\n\n"

        yield f"data: {json.dumps({'type': 'status', 'agent': agent_name, 'status': 'completed'})}\n\n"

    except Exception as e:
        logger.error(f"Error executing ADK Agent: {e}", exc_info=True)
        yield f"data: {json.dumps({'type': 'log', 'agent': agent_name, 'content': f'Execution Error: {str(e)}'})}\n\n"
        yield f"data: {json.dumps({'type': 'status', 'agent': agent_name, 'status': 'failed'})}\n\n"

# ----------------------------------------------------
# Mock Fallback Simulator (Zero Configuration)
# ----------------------------------------------------

async def execute_mock_agent(
    agent_name: str,
    session_id: str,
    task_id: str = None,
    args: dict = None
) -> AsyncGenerator[str, None]:
    """Simulates agent run loops with timed steps, matching progress UI expectations."""
    args = args or {}
    
    yield f"data: {json.dumps({'type': 'status', 'agent': agent_name, 'status': 'running'})}\n\n"
    await asyncio.sleep(0.5)

    logs = {
        "TaskIntelligenceAgent": [
            "Opening guide pdf metadata...",
            "Scanning document sections, extracting tables and checklists...",
            "Formatting task descriptions and deadlines..."
        ],
        "EventPlannerAgent": [
            f"Analyzing event goal '{task_id or 'General Workshop'}'...",
            "Generating comprehensive timeline, schedules, and agendas...",
            "Drafting logistics needs, permissions, and risk mitigations..."
        ],
        "MarketingAgent": [
            "Formulating copy templates matching requested tone...",
            f"Drafting LinkedIn post and X thread using tone: {args.get('tone', 'Professional')}...",
            "Formatting WhatsApp alerts and Email briefs..."
        ],
        "ReelCreatorAgent": [
            "Designing visual storyboard sequence...",
            "Compiling scene visual elements, camera directions, and voiceovers...",
            "Formulating Kling and Veo prompts for B-rolls..."
        ],
        "SubmissionValidator": [
            "Accessing uploaded photos and checklists...",
            f"Auditing photo count (found {args.get('photoCount', 0)}/3) and spreadsheets...",
            "Generating verified compliance status..."
        ],
        "ReportGenerator": [
            "Ingesting session state records...",
            "Structuring summaries, metrics, and activities...",
            "Generating final Markdown document..."
        ]
    }.get(agent_name, ["Analyzing inputs...", "Executing agent tasks...", "Finalizing outputs..."])

    for log in logs:
        yield f"data: {json.dumps({'type': 'log', 'agent': agent_name, 'content': log})}\n\n"
        await asyncio.sleep(0.8)

    # Compile Mock outputs
    output = {}
    if agent_name == "TaskIntelligenceAgent":
        output = {
            "tasks": [
                {
                    "id": "task-1",
                    "title": "Host Gemini Workshop",
                    "description": "Organize a hands-on developer workshop demonstrating Gemini API integration, multimodal prompts, and agentic workflows on campus.",
                    "deadline": "2026-07-20",
                    "priority": "High",
                    "deliverables": [
                        "RSVP form & Registration count",
                        "Event photos (minimum 3 showing speaker and audience)",
                        "Feedback forms completed (minimum 15)",
                        "Event report submission"
                    ]
                },
                {
                    "id": "task-2",
                    "title": "Publish Social Media Campaign",
                    "description": "Create and publish promotional materials for the upcoming community events across LinkedIn, Instagram, and X.",
                    "deadline": "2026-07-15",
                    "priority": "Medium",
                    "deliverables": [
                        "Social media links with screenshots",
                        "Engagement metrics report"
                    ]
                },
                {
                    "id": "task-3",
                    "title": "Submit Monthly Report",
                    "description": "Generate and submit the final monthly summary report covering campus activities, workshops, social impact, and feedback.",
                    "deadline": "2026-07-30",
                    "priority": "High",
                    "deliverables": [
                        "Executive Summary report PDF / Markdown",
                        "Google Docs link for review"
                    ]
                }
            ]
        }
    elif agent_name == "EventPlannerAgent":
        output = {
            "concept": "A hands-on, interactive code lab called 'Build Your First AI Agent with Gemini'. Focuses on setting up Google's new GenAI SDK and building a personal tutor chatbot.",
            "agenda": [
                { "time": "02:00 PM - 02:15 PM", "item": "Introduction to Google Student Ambassadors & Gemini API Overview" },
                { "time": "02:15 PM - 03:00 PM", "item": "Hands-on Code Lab: Prompt Engineering & Multimodal Inputs" },
                { "time": "03:00 PM - 03:45 PM", "item": "Building a Simple LangGraph / ADK Agent" },
                { "time": "03:45 PM - 04:00 PM", "item": "Q&A, Feedback Collection, and Networking" }
            ],
            "timeline": "Week 1: Booking venue and launching registrations. Week 2: Developing code slides. Week 3: Hosting workshop and gathering feedback.",
            "resources": [
                "Gemini API Keys for attendees",
                "Github repository with boilerplate code",
                "Stickers and swags from Google Developer relations",
                "University classroom with projector and Wi-Fi"
            ],
            "teamAllocation": [
                { "role": "Lead Speaker", "name": "Alex Rivers (GSA)" },
                { "role": "Technical Assistants", "name": "Sarah & Ken (GDG Campus Core members)" },
                { "role": "Logistics & Photos", "name": "Jane Doe" }
            ],
            "budget": "$50 (for light snacks, soft drinks, and printouts)",
            "risks": "1. Campus Wi-Fi instability. Mitigation: Prepare offline backup slide deck and pre-download packages. 2. Low turnout. Mitigation: Blast reminders in WhatsApp/Telegram student channels.",
            "permissions": "Room 403 booked and approved by University Academic Dean.",
            "venueChecklist": [
                { "item": "Projector and HDMI adapters", "checked": True },
                { "item": "Power extension boards", "checked": True },
                { "item": "Seating capacity of 40", "checked": True },
                { "item": "Microphone & Sound System", "checked": False }
            ],
            "successMetrics": {
                "registrations": 50,
                "attendance": "30+ students",
                "averageFeedbackScore": "4.5 / 5.0"
            }
        }
    elif agent_name == "MarketingAgent":
        tone = args.get("tone", "Professional")
        output = {
            "linkedIn": f"🚀 [{tone} Mode] Ready to build the future of AI? Join me for a hands-on workshop: 'Build Your First AI Agent with Gemini' on campus!\n\nWe'll cover:\n✅ Google GenAI SDK basics\n✅ Multimodal prompting techniques\n\n📅 Date: July 20, 2026\n📍 Venue: Room 403\n#GoogleStudentAmbassadors #GDGonCampus #GeminiAPI",
            "instagram": f"💡 [{tone} Mode] Build your own AI buddy! Join our hands-on workshop 'Build Your First AI Agent with Gemini'.\nLink in bio to register! #gdg #gemini #googleai",
            "instagramCarousel": [
                "Slide 1: Build Your First AI Agent with Gemini - Hands-on Code Lab",
                "Slide 2: What we will build: A personal tutor chatbot.",
                "Slide 3: RSVP: Scan QR code or visit link in bio. Room 403, July 20th!"
            ],
            "xThread": [
                "1/ Let's build AI agents! Next week, we are hosting a hands-on Gemini workshop at our campus.",
                "2/ We will use Google's new GenAI SDK in Python. Join us in Room 403, July 20 at 2 PM!"
            ],
            "whatsapp": f"📢 *[{tone} Mode] GDG on Campus: Gemini Code Lab* 📢\nHi guys! We are organizing a hands-on workshop on building AI Agents using Google Gemini.\n🗓️ *Date:* July 20\n📍 *Venue:* Room 403\n🔗 *Register here:* [LINK]",
            "telegram": f"🚀 *[{tone} Mode] Gemini API Workshop*\nBuild Your First AI Agent with Gemini\n📅 July 20, 2 PM\n📍 Room 403\n🔗 RSVP: [Link]",
            "emailInvitation": f"Subject: Invitation: Build Your First AI Agent (Tone: {tone})\n\nDear Students,\n\nJoin us for 'Build Your First AI Agent with Gemini' on July 20, 2:00 PM in Room 403.",
            "posterText": "GEMINI WORKSHOP. JULY 20, ROOM 403.",
            "hashtags": "#GoogleDeveloper #GeminiAPI #GSABuddy",
            "cta": "RSVP Now at studentevents.google.com/gsa-gemini"
        }
    elif agent_name == "ReelCreatorAgent":
        output = {
            "concept": "Show visual magic of multimodal Gemini API by solving a handwritten math problem on screen.",
            "hook": "Don't write boilerplate code anymore! Build a Gemini solver in 3 lines.",
            "storyboard": [
                { "scene": 1, "visual": "Student struggling with homework", "camera": "Macro, shallow", "audio": "Sigh sound", "voiceover": "Stuck on a tricky problem?", "duration": "3s" },
                { "scene": 2, "visual": "Phone takes photo of paper", "camera": "POV", "audio": "Shutter click", "voiceover": "Just snap a picture of it...", "duration": "3s" },
                { "scene": 3, "visual": "Python terminal printing solution", "camera": "Screen capture", "audio": "Electronic beat", "voiceover": "And let Gemini API do the rest.", "duration": "5s" }
            ],
            "musicSuggestion": "Upbeat Tech Synthwave (115 BPM)",
            "thumbnailIdea": "Glow screen displaying code: 'BUILD AI IN 3 LINES'.",
            "aiPrompts": {
                "kling": "Close up of student typing on a glowing laptop in a dark room, cyber-neon lighting, 8k.",
                "hailuo": "Flythrough of futuristic tech classroom.",
                "veo": "Friendly 3D robot coding, smooth cycles."
            }
        }
    elif agent_name == "SubmissionValidator":
        photo_count = args.get("photoCount", 0)
        has_sheet = args.get("hasSheet", False)
        has_social = args.get("hasSocialLink", False)
        
        progress = 20
        checklist = [
            { "id": "v1", "label": "Event RSVP form and registration count", "checked": True, "details": "RSVP metrics validated." }
        ]
        
        if has_sheet:
            progress += 30
            checklist.append({ "id": "v2", "label": "Attendance proof sheet", "checked": True, "details": "attendance_list.xlsx validated." })
        else:
            checklist.append({ "id": "v2", "label": "Attendance proof sheet", "checked": False, "details": "Missing attendance list attachment." })
            
        if photo_count >= 3:
            progress += 30
            checklist.append({ "id": "v3", "label": "Minimum 3 event photos", "checked": True, "details": f"Verified {photo_count} audience photos." })
        else:
            checklist.append({ "id": "v3", "label": "Minimum 3 event photos", "checked": False, "details": f"Only found {photo_count} photo(s). Need at least 3 photos showing speaker and audience." })
            
        if has_social:
            progress += 20
            checklist.append({ "id": "v4", "label": "Social media post screenshot & link", "checked": True, "details": "Social URL validated." })
        else:
            checklist.append({ "id": "v4", "label": "Social media post screenshot & link", "checked": False, "details": "Missing social proof link." })
            
        output = {
            "checklist": checklist,
            "progress": progress,
            "isPassed": progress == 100
        }
    elif agent_name == "ReportGenerator":
        output = {
            "markdown": """# Monthly Activity Report - July 2026
**Google Student Ambassador Program**

## Executive Summary
Successfully organized hands-on developer training workshops on campus, helping students construct Gemini AI agents.

## Activities
- **Gemini API Code Lab (July 20):** Hands-on session in Room 403. Attended by 32 students.
- **Social Promo Campaign:** LinkedIn announcements generated 1,200+ impressions.

## Metrics
- Total Registrations: 50
- Total Attendees: 32
- Avg Feedback Score: 4.6 / 5.0
"""
        }

    yield f"data: {json.dumps({'type': 'result', 'agent': agent_name, 'output': output})}\n\n"
    yield f"data: {json.dumps({'type': 'status', 'agent': agent_name, 'status': 'completed'})}\n\n"

# ----------------------------------------------------
# Unified Async Generator dispatcher
# ----------------------------------------------------

async def run_agent_session_async(
    agent_name: str,
    session_id: str,
    user_id: str,
    task_id: str = None,
    args: dict = None
) -> AsyncGenerator[str, None]:
    if is_gemini_available():
        logger.info(f"Executing active ADK Agent: {agent_name}")
        async for chunk in execute_adk_agent(agent_name, session_id, user_id, task_id, args):
            yield chunk
    else:
        logger.info(f"Executing Mock Agent Simulation: {agent_name}")
        async for chunk in execute_mock_agent(agent_name, session_id, task_id, args):
            yield chunk
