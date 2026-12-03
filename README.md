The Hope – An Online Mental Wellness Support PortalThe Hope is an accessible, web-based mental wellness support platform designed as an MCA Mini Project. It provides individuals with a safe, simple, and stigma-free digital space for self-reflection, guided self-care activities, supportive AI conversation, and curated mental health resources.🌐 Live Frontend Demo: https://the-hope-3287tr1hr-alpha-d5b3.vercel.app/📌 Problem Statement & ObjectivesMany individuals hesitate to seek mental wellness support due to stigma, confusion, or difficulty finding trustworthy information. The Hope bridges this gap by offering:Accessible Self-Reflection: Simple, non-diagnostic well-being check-ins to track mood, stress, and sleep.Actionable Self-Care: Guided breathing exercises, grounding techniques, and journaling prompts.AI Wellness Companion: A supportive conversational assistant powered by an external LLM API.Curated Resource Library: Searchable educational articles and a professional support/helpline directory.Disclaimer: The Hope is designed strictly for general wellness, self-reflection, and educational support. It does not provide medical diagnoses, clinical assessments, or replace professional healthcare services.✨ Key FeaturesUser Authentication: Secure registration and login system with password hashing and user-specific data access.Well-being Check-in: Interactive check-ins for mood, stress levels, and sleep quality with personalized next-step suggestions.Guided Activities: Step-by-step breathing exercises, grounding techniques, and guided journaling.AI Wellness Companion: Real-time supportive chat interface backed by FastAPI and an external LLM API (with API keys secured on the backend).Resource Library & Bookmarks: Searchable wellness articles with bookmarking support to save helpful guides.Support Directory: Verified professional support information and urgent-help guidance.🛠️ Technology StackLayerTechnologyRoleFrontendHTML5, Tailwind CSS, Vanilla JavaScriptResponsive UI structure, calming styling, and client-side interactivityBackendPython (FastAPI)RESTful APIs, authentication, business logic, and LLM integrationDatabaseMongoDBDocument storage for users, check-ins, resources, and bookmarksAI IntegrationExternal LLM APIGenerates supportive responses via secure backend callsDeploymentVercelStatic frontend hosting🏗️ System Architecture[ User Browser ]
       │
       ▼
[ Frontend: HTML, Tailwind CSS, Vanilla JS ]
       │  (REST API Requests)
       ▼
[ Backend: Python FastAPI ] ──────────► [ External LLM API ]
       │                                (AI Companion Responses)
       ▼
[ Database: MongoDB ]
(Users, Check-ins, Resources, Bookmarks)
🗄️ Database Schema (MongoDB Collections)users: Stores registered user profiles and securely hashed passwords.check_ins: Records mood, stress, sleep inputs, and submission timestamps.resources: Stores curated wellness articles, categories, and external source links.bookmarks: Maps users to their saved wellness resources.activity_logs: Tracks completed guided self-care activities.📂 Project StructureThe_Hope/
├── Fronted/
│   ├── index.html          # Landing & home page
│   ├── check-in.html       # Well-being check-in interface
│   ├── activities.html     # Guided breathing, grounding & journaling
│   ├── companion.html      # AI Wellness Companion chat UI
│   ├── resources.html      # Searchable resource library & bookmarks
│   ├── support.html        # Professional support & helpline directory
│   ├── style.css           # Custom styles
│   └── *.js                # Page-specific Vanilla JS logic
├── backend/                # Python FastAPI server & database integration
├── .gitignore              # Excludes venv, node_modules, and .env files
└── README.md               # Project documentation
🚀 Getting Started (Run Locally)1. Clone the Repositorygit clone https://github.com/lokesh-bhandari12/The-hope.git
cd The-hope
2. Run the FrontendSince the frontend uses plain HTML, Tailwind CSS, and Vanilla JavaScript:Open Fronted/index.html directly in your browser, orUse the Live Server extension in VS Code for local development.3. Run the Backend (FastAPI)cd backend
python -m venv venv
# Activate virtual environment (Windows):
venv\Scripts\activate
# Install dependencies:
pip install -r requirements.txt
# Start the FastAPI server:
uvicorn main:app --reload
(Ensure you configure your .env file in the backend/ folder with your MONGODB_URI and LLM_API_KEY before starting the server.)🔮 Future ScopeDedicated user dashboard for long-term mood and activity trend visualization.Enhanced granular privacy and data export controls.Retrieval-Augmented Generation (RAG) using clinically reviewed mental health sources.👥 Project Team (MCA Mini Project)[Member 1 Name] – Frontend & UI/UX Design[Member 2 Name] – Backend & Database Architecture[Member 3 Name] – AI Integration & TestingCourse: Master of Computer Applications (MCA)Institution: [College Name]