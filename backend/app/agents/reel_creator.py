from typing import List, Optional
from pydantic import BaseModel, Field
from google.adk.agents import LlmAgent
from app.config import is_gemini_available

class StoryboardScene(BaseModel):
    scene: int = Field(description="Scene number")
    visual: str = Field(description="What to show on screen")
    camera: str = Field(description="Camera angles and shot types, e.g. POV, macro, tracking")
    audio: str = Field(description="Background sound effects or music transitions")
    voiceover: str = Field(description="Speech narration spoken by host")
    duration: str = Field(description="Duration in seconds, e.g. 3s, 5s")

class VideoAiPrompts(BaseModel):
    kling: str = Field(description="Video generator prompt for Kling AI")
    hailuo: str = Field(description="Video generator prompt for Hailuo AI")
    veo: str = Field(description="Video generator prompt for Google Veo")

class ReelOutput(BaseModel):
    concept: str = Field(description="Main theme of the reel")
    hook: str = Field(description="First 3-seconds attention hook")
    storyboard: List[StoryboardScene] = Field(description="Scene by scene breakdown")
    musicSuggestion: str = Field(description="Style of background music")
    thumbnailIdea: str = Field(description="Cover thumbnail layout description")
    aiPrompts: VideoAiPrompts = Field(description="AI video generator prompts")

REEL_CREATOR_INSTRUCTIONS = """
You are the GSA Reel Storyboard Agent. Your job is to plan engaging, short-form video scripts (Instagram Reels, YouTube Shorts) to promote campus activities.

Given the event data, you will construct:
- An attention-grabbing hook (first 3 seconds).
- A scene-by-scene storyboard (visual details, camera angles, background sounds, voiceover speech, and scene durations).
- A backing track theme suggestion.
- Cover thumbnail designs.
- Highly detailed text-to-video prompts to feed into AI generators (Kling, Hailuo, Google Veo) to compile matching B-roll footage.

Output matches the ReelOutput schema.
"""

def create_reel_creator_agent() -> Optional[LlmAgent]:
    if not is_gemini_available():
        return None
        
    return LlmAgent(
        name="ReelCreatorAgent",
        description="Generates short-form video storyboards, voiceovers, and AI video generator prompts.",
        instruction=REEL_CREATOR_INSTRUCTIONS,
        model="gemini-2.5-flash",
        output_schema=ReelOutput,
        output_key="reel"
    )
