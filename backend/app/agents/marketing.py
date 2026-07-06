from typing import List, Optional
from pydantic import BaseModel, Field
from google.adk.agents import LlmAgent
from app.config import is_gemini_available

class MarketingOutput(BaseModel):
    linkedIn: str = Field(description="LinkedIn post copy")
    instagram: str = Field(description="Instagram caption")
    instagramCarousel: List[str] = Field(description="Slide-by-slide copy for an Instagram carousel")
    xThread: List[str] = Field(description="X/Twitter thread posts")
    whatsapp: str = Field(description="WhatsApp announcement message")
    telegram: str = Field(description="Telegram channel notification")
    emailInvitation: str = Field(description="Professional email invitation")
    posterText: str = Field(description="Main title and copy to print on physical posters")
    hashtags: str = Field(description="Curated hashtags list")
    cta: str = Field(description="Clear call to action links or text")

MARKETING_INSTRUCTIONS = """
You are the GSA Marketing Agent. Your job is to draft creative and highly engaging promotional campaigns for GSA community events.

Given the event details and a requested tone, you must generate campaign material for various platforms:
- LinkedIn: Focus on networking, tech skills, and carrier growth.
- Instagram: Highly visual and catchy.
- Instagram Carousel: Slide-by-slide text guides.
- X/Twitter: A short thread (3-5 tweets) highlighting what they'll learn.
- WhatsApp & Telegram: Concise, action-oriented alerts.
- Email: Formatted invitation to students.
- Poster Text: Short punchy text for graphic banners.

Tones support:
- Professional: Academic, career, and value-focused.
- Friendly: Inviting, community, and social-focused.
- Technical: Highlights APIs, code examples, SDKs, and engineering details.
- Fun: Casual, exciting, highlighting swag, food, and high energy.

Output matches the MarketingOutput schema.
"""

def create_marketing_agent() -> Optional[LlmAgent]:
    if not is_gemini_available():
        return None
        
    return LlmAgent(
        name="MarketingAgent",
        description="Generates promotional social campaigns in professional, friendly, technical, or fun tones.",
        instruction=MARKETING_INSTRUCTIONS,
        model="gemini-2.5-flash",
        output_schema=MarketingOutput,
        output_key="marketing"
    )
