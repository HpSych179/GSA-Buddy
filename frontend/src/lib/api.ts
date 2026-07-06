import { localDb } from './firebase';
const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000';

export interface Task {
  id: string;
  title: string;
  description: string;
  deadline: string;
  priority: 'High' | 'Medium' | 'Low';
  deliverables: string[];
  status: 'Not Started' | 'In Progress' | 'Completed';
  progress: number;
}

// ----------------------------------------------------
// Mock Data for Fallback Simulation
// ----------------------------------------------------

const MOCK_TASKS: Task[] = [
  {
    id: 'task-1',
    title: 'Host Gemini Workshop',
    description: 'Organize a hands-on developer workshop demonstrating Gemini API integration, multimodal prompts, and agentic workflows on campus.',
    deadline: '2026-07-20',
    priority: 'High',
    deliverables: [
      'RSVP form & Registration count',
      'Event photos (minimum 3 showing speaker and audience)',
      'Feedback forms completed (minimum 15)',
      'Event report submission'
    ],
    status: 'Not Started',
    progress: 0
  },
  {
    id: 'task-2',
    title: 'Publish Social Media Campaign',
    description: 'Create and publish promotional materials for the upcoming community events across LinkedIn, Instagram, and X.',
    deadline: '2026-07-15',
    priority: 'Medium',
    deliverables: [
      'Social media links with screenshots',
      'Engagement metrics report'
    ],
    status: 'Not Started',
    progress: 0
  },
  {
    id: 'task-3',
    title: 'Submit Monthly Report',
    description: 'Generate and submit the final monthly summary report covering campus activities, workshops, social impact, and feedback.',
    deadline: '2026-07-30',
    priority: 'High',
    deliverables: [
      'Executive Summary report PDF / Markdown',
      'Google Docs link for review'
    ],
    status: 'Not Started',
    progress: 0
  }
];

const MOCK_EVENT_PLAN = {
  concept: "A hands-on, interactive code lab called 'Build Your First AI Agent with Gemini'. Focuses on setting up Google's new GenAI SDK and building a personal tutor chatbot.",
  agenda: [
    { time: "02:00 PM - 02:15 PM", item: "Introduction to Google Student Ambassadors & Gemini API Overview" },
    { time: "02:15 PM - 03:00 PM", item: "Hands-on Code Lab: Prompt Engineering & Multimodal Inputs" },
    { time: "03:00 PM - 03:45 PM", item: "Building a Simple LangGraph / ADK Agent" },
    { time: "03:45 PM - 04:00 PM", item: "Q&A, Feedback Collection, and Networking" }
  ],
  timeline: "Week 1: Booking venue and launching registrations. Week 2: Developing code slides. Week 3: Hosting workshop and gathering feedback.",
  resources: [
    "Gemini API Keys for attendees",
    "Github repository with boilerplate code",
    "Stickers and swags from Google Developer relations",
    "University classroom with projector and Wi-Fi"
  ],
  teamAllocation: [
    { role: "Lead Speaker", name: "Alex Rivers (GSA)" },
    { role: "Technical Assistants", name: "Sarah & Ken (GDG Campus Core members)" },
    { role: "Logistics & Photos", name: "Jane Doe" }
  ],
  budget: "$50 (for light snacks, soft drinks, and printouts)",
  risks: "1. Campus Wi-Fi instability. Mitigation: Prepare offline backup slide deck and pre-download packages. 2. Low turnout. Mitigation: Blast reminders in WhatsApp/Telegram student channels.",
  permissions: "Room 403 booked and approved by University Academic Dean.",
  venueChecklist: [
    { item: "Projector and HDMI adapters", checked: true },
    { item: "Power extension boards", checked: true },
    { item: "Seating capacity of 40", checked: true },
    { item: "Microphone & Sound System", checked: false }
  ],
  successMetrics: {
    registrations: 50,
    attendance: "30+ students",
    averageFeedbackScore: "4.5 / 5.0"
  }
};

const MOCK_MARKETING = {
  linkedIn: `🚀 Ready to build the future of AI? Join me for a hands-on workshop: "Build Your First AI Agent with Gemini" on campus! 

We'll cover:
✅ Google GenAI SDK basics
✅ Multimodal prompting techniques
✅ Hands-on live-coding tutor bot

📅 Date: July 20, 2026
c🕒 Time: 2:00 PM
📍 Venue: Room 403, Academic Block

RSVP now (link in bio) and bring your laptops! 💻
#GoogleStudentAmbassadors #GDGonCampus #GeminiAPI #ArtificialIntelligence #StudentDevelopers`,
  instagram: `💡 Build your own AI buddy! Join our hands-on workshop "Build Your First AI Agent with Gemini". Learn to code with Google's latest models.

👉 Swipe to see details!
📍 Room 403
📅 July 20, 2:00 PM
🔗 Link to register in bio. Limited seats!

#gdg #gemini #gsa #ambassador #coding #python #googleai #developer`,
  instagramCarousel: [
    "Slide 1: Build Your First AI Agent with Gemini - Hands-on Code Lab",
    "Slide 2: What we will build: A personal tutor chatbot that answers questions based on lecture notes.",
    "Slide 3: What to bring: Laptop, charger, and an active Google account.",
    "Slide 4: RSVP: Scan QR code or visit link in bio. Room 403, July 20th!"
  ],
  xThread: [
    "1/ Let's build AI agents! Next week, we are hosting a hands-on Gemini workshop at our campus. Here is what we are building: 🤖👇",
    "2/ We will use Google's new GenAI SDK in Python to prompt Gemini 2.5 and parse text, image, and PDF files. Complete code templates will be provided.",
    "3/ We will then wire it into a simple agent loop that can search the web and run calculations automatically. Perfect for student projects!",
    "4/ Join us in Room 403, July 20 at 2 PM. Space is limited! Register here: [Link] #GoogleAI #StudentDevelopers"
  ],
  whatsapp: `📢 *GDG on Campus: Gemini Code Lab* 📢
Hi guys! We are organizing a hands-on workshop on building AI Agents using Google Gemini. It's a great chance to learn GenAI and get certificates.

🗓️ *Date:* July 20 (Monday)
🕒 *Time:* 2:00 PM
📍 *Venue:* Room 403
🔗 *Register here:* [LINK]

Bring your laptops and chargers. See you there! 🚀`,
  telegram: `🚀 *Gemini API Workshop*
Want to learn how to build AI apps? Join our developer workshop:
*Build Your First AI Agent with Gemini*
📅 July 20, 2 PM
📍 Room 403, Academic Block
🔗 RSVP: [Link]
_Google Student Ambassadors event_`,
  emailInvitation: `Subject: Invitation: Build Your First AI Agent with Gemini (Code Lab)

Dear Students,

We are excited to invite you to our upcoming workshop, "Build Your First AI Agent with Gemini," hosted by your campus Google Student Ambassador.

This hands-on session is designed for student developers who want to learn how to integrate Gemini into their apps.

Event Details:
- Date: July 20, 2026
- Time: 2:00 PM - 4:00 PM
- Venue: Room 403, Academic Block
- Requirements: Laptop, Charger, Google Account

Register here: [RSVP LINK]

We look forward to seeing you there!

Best regards,
Google Student Ambassador Team`,
  posterText: "GOOGLE STUDENT AMBASSADORS PRESENT: GEMINI WORKSHOP. CODE FIRSTHAND WITH AI. JULY 20, ROOM 403.",
  hashtags: "#GoogleDeveloper #GeminiAPI #GSABuddy #GDGonCampus",
  cta: "RSVP Now at studentevents.google.com/gsa-gemini"
};

const MOCK_REEL = {
  concept: "Show visual magic of multimodal Gemini API by uploading a photo of a handwritten math problem and showing Gemini solving it in real-time.",
  hook: "Don't write boilerplates anymore! Let me show you how to write a Python script that solves homework using Google's Gemini in 3 lines.",
  storyboard: [
    { scene: 1, visual: "Close up of student struggling with homework on desk", camera: "Macro, shallow depth", audio: "Sighing sound, clock ticking", voiceover: "Stuck on a tricky coding or math problem?", duration: "3s" },
    { scene: 2, visual: "Phone screen opens camera, takes photo of screen/paper", camera: "POV over shoulder", audio: "Camera click sound", voiceover: "Just snap a picture of it...", duration: "3s" },
    { scene: 3, visual: "Python terminal running and printing explanation in real time", camera: "Screen capture, zoom in", audio: "Upbeat electronic synth beat starts", voiceover: "And let Gemini API do the rest. The model breaks it down scene-by-scene.", duration: "5s" },
    { scene: 4, visual: "Host pointing to registration details on projector screen", camera: "Medium shot", audio: "Synth swell", voiceover: "Learn how to build this yourself! Join the Gemini Code Lab in Room 403 on July 20. Register at link in bio!", duration: "4s" }
  ],
  musicSuggestion: "Upbeat Lo-Fi Synthwave (115 BPM) to give a techy and relaxing developer vibe.",
  thumbnailIdea: "High contrast image of phone screen displaying terminal code, overlaid with glowing Gemini logo. Text: 'BUILD AI IN 3 LINES'.",
  aiPrompts: {
    kling: "Close up of a student typing on a glowing laptop keyboard in a dark room, cyber-neon lighting, photorealistic 8k, 60fps.",
    hailuo: "Camera flythrough of a futuristic classroom with students building holographic robots, cinematic lighting.",
    veo: "An animated 3D render of a cute Google Gemini robot coding on a tiny computer, friendly colors, smooth cycles."
  }
};

const MOCK_VALIDATION = {
  checklist: [
    { id: "v1", label: "Event RSVP form and registration count", checked: true, details: "35 students registered" },
    { id: "v2", label: "Attendance proof (uploaded sheet)", checked: true, details: "attendance_list.xlsx uploaded" },
    { id: "v3", label: "Minimum 3 event photos", checked: false, details: "Only 1 photo detected. Need 2 more photos showing audience." },
    { id: "v4", label: "Social media post screenshot & link", checked: true, details: "LinkedIn post link validated" },
    { id: "v5", label: "Completed feedback forms (minimum 15)", checked: false, details: "Only 12 feedback forms collected." }
  ],
  progress: 60,
  isPassed: false
};

const MOCK_REPORT = {
  markdown: `# Monthly Activity Report - July 2026
**Google Student Ambassador Program**

## Executive Summary
This month, the campus community successfully organized and executed key workshops around Google Gemini API. We reached over 50 registered student developers, fostering interest in generative AI and Python app development.

## Objectives
1. Introduce students to Google's GenAI Python SDK.
2. Teach hands-on agent development.
3. Build a community of student AI enthusiasts.

## Activities
- **Gemini API Code Lab (July 20):** Hand-on session in Room 403. Attended by 32 students.
- **Social Promo Campaign:** Posts on X and LinkedIn generated 1,200+ impressions.

## Metrics
- Total Registrations: 50
- Total Attendees: 32
- Avg Feedback Score: 4.6 / 5.0
- Submissions Uploaded: 3/5 components verified.

## Challenges & Solutions
- *Challenge:* Unstable classroom Wi-Fi.
- *Solution:* Encouraged students to tether mobile data and pre-shared zip folder of code templates.

## Future Improvements
Implement Google Colab links for workshops to avoid local python dependency installations entirely.
`
};

// ----------------------------------------------------
// Service Client Actions
// ----------------------------------------------------

export const uploadGuide = async (file: File, sessionId: string, userId: string): Promise<Task[]> => {
  try {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('session_id', sessionId);
    formData.append('user_id', userId);

    const response = await fetch(`${BACKEND_URL}/api/guide/upload`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) throw new Error('Failed to upload file to backend');
    const data = await response.json();
    return data.tasks;
  } catch (error) {
    console.warn("Backend unavailable. Simulating task extraction locally.", error);
    // Simulate latency
    await new Promise(resolve => setTimeout(resolve, 2500));
    
    // Save to local storage mock db
    localDb.set(`tasks_${sessionId}`, MOCK_TASKS);
    return MOCK_TASKS;
  }
};

export const queryRag = async (query: string, sessionId: string): Promise<{ answer: string; sources: string[] }> => {
  try {
    const response = await fetch(`${BACKEND_URL}/api/guide/query`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, session_id: sessionId }),
    });

    if (!response.ok) throw new Error('RAG query failed');
    return await response.json();
  } catch (error) {
    console.warn("Backend offline. Generating mock RAG response.", error);
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Match basic terms
    const qLower = query.toLowerCase();
    let answer = "According to the GSA Monthly Guide, events should focus on hands-on developer training using Google Gemini, Vertex AI, or Web GenAI technologies. Keep track of attendance and submit 3 photos.";
    let sources = ["Page 2: Monthly Goals", "Page 5: Submission Guidelines"];
    
    if (qLower.includes('deliver') || qLower.includes('submit')) {
      answer = "You must submit: 1. Event registration count, 2. Minimum of 3 photos showing the room/audience, 3. Feedback surveys from at least 15 attendees, and 4. Links to social media announcements.";
      sources = ["Page 5: Deliverables Checklist"];
    } else if (qLower.includes('budget') || qLower.includes('money')) {
      answer = "Budget allocations of up to $50 can be reimbursed for food and drinks. All receipts must be scanned and uploaded in the submission tracker.";
      sources = ["Page 3: Budget and Reimbursements"];
    }
    
    return { answer, sources };
  }
};

export const runAgentStream = async (
  agentName: string,
  sessionId: string,
  userId: string,
  taskId: string | undefined,
  additionalArgs: any,
  onEvent: (event: any) => void
): Promise<void> => {
  try {
    const response = await fetch(`${BACKEND_URL}/api/agents/run`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        agent_name: agentName,
        session_id: sessionId,
        user_id: userId,
        task_id: taskId,
        args: additionalArgs
      }),
    });

    if (!response.ok) throw new Error('Agent run failed');
    
    const reader = response.body?.getReader();
    if (!reader) throw new Error('Readable stream not supported');

    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      
      // Save the last line if it's incomplete
      buffer = lines.pop() || '';

      for (const line of lines) {
        const cleaned = line.trim();
        if (cleaned.startsWith('data:')) {
          try {
            const eventData = JSON.parse(cleaned.substring(5).trim());
            onEvent(eventData);
          } catch (e) {
            console.error("Failed to parse event JSON", cleaned, e);
          }
        }
      }
    }
  } catch (error) {
    console.warn(`Backend offline. Running frontend simulation for ${agentName}.`, error);
    await simulateAgentStream(agentName, taskId, onEvent);
  }
};

// ----------------------------------------------------
// Agent Event Stream Simulator (Local Fallback)
// ----------------------------------------------------

const simulateAgentStream = async (
  agentName: string,
  taskId: string | undefined,
  onEvent: (event: any) => void
) => {
  // Step 1: Running
  onEvent({ type: 'status', agent: agentName, status: 'running' });
  await new Promise(resolve => setTimeout(resolve, 800));

  // Step 2: Logging progress chunks
  const logs = {
    TaskIntelligenceAgent: [
      "Analyzing PDF structures and tables...",
      "Extracting ambassador guidelines and key calendar deadlines...",
      "Structuring deliverables checklist and priorities in JSON format..."
    ],
    EventPlannerAgent: [
      "Reading task info for 'Host Gemini Workshop'...",
      "Generating workshop agendas and hour-by-hour code lab schedule...",
      "Drafting room setup checklist, permissions, and risk mitigations..."
    ],
    MarketingAgent: [
      "Analyzing event timeline and audience profiles...",
      "Drafting professional LinkedIn post and tags...",
      "Writing friendly Telegram & WhatsApp text alerts..."
    ],
    ReelCreatorAgent: [
      "Brainstorming engaging concepts for student Instagram Reels...",
      "Structuring scene-by-scene script and Voiceover...",
      "Generating text prompts for AI Video tools (Veo, Kling)..."
    ],
    SubmissionValidator: [
      "Checking uploaded attendance lists...",
      "Validating photos metadata and photo counts...",
      "Analyzing feedback scores and compiling deficiencies..."
    ],
    ReportGenerator: [
      "Compiling objectives, activities, and challenges from workspace state...",
      "Formulating metrics and future recommendations...",
      "Generating final markdown report..."
    ]
  }[agentName] || ["Analyzing inputs...", "Executing calculations...", "Saving results..."];

  for (const log of logs) {
    onEvent({ type: 'log', agent: agentName, content: log });
    await new Promise(resolve => setTimeout(resolve, 1000));
  }

  // Step 3: Completed status
  onEvent({ type: 'status', agent: agentName, status: 'completed' });
  
  // Step 4: Output result card
  let result = {};
  if (agentName === 'TaskIntelligenceAgent') {
    result = MOCK_TASKS;
  } else if (agentName === 'EventPlannerAgent') {
    result = MOCK_EVENT_PLAN;
  } else if (agentName === 'MarketingAgent') {
    result = MOCK_MARKETING;
  } else if (agentName === 'ReelCreatorAgent') {
    result = MOCK_REEL;
  } else if (agentName === 'SubmissionValidator') {
    result = MOCK_VALIDATION;
  } else if (agentName === 'ReportGenerator') {
    result = MOCK_REPORT;
  }
  
  onEvent({ type: 'result', agent: agentName, output: result });
};
