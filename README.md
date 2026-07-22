<div align="center">

# ✈️ AAI NOTAM Assistant

### **Intelligent Aviation Information & NOTAM RAG Processing System**

An AI-powered Retrieval-Augmented Generation (RAG) platform built for the **Airports Authority of India (AAI)** and aviation professionals (Pilots, Air Traffic Controllers, and Flight Dispatchers) to ingest, decode, search, and analyze complex Notices to Airmen (NOTAMs) using natural language.

[![License](https://img.shields.io/badge/License-AAI%20Internal-blue.svg?style=for-the-badge&logo=airport&logoColor=white)](#license)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v3-38B2AC?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Express.js-4.x-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.100+-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![Python](https://img.shields.io/badge/Python-3.10+-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org/)
[![Groq Llama 3.1](https://img.shields.io/badge/Groq-Llama%203.1%208B-f05223?style=for-the-badge&logo=meta&logoColor=white)](https://groq.com/)
[![ChromaDB](https://img.shields.io/badge/VectorDB-Chroma-ff6600?style=for-the-badge&logo=databricks&logoColor=white)](https://www.trychroma.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)

<br/>

![AAI NOTAM Assistant Hero Banner](./assets/hero_banner.png)

</div>

---

## 📑 Table of Contents

- [📌 Overview](#-overview)
- [✨ Key Features](#-key-features)
- [📸 Screenshots & UI Showcase](#-screenshots--ui-showcase)
- [🏗️ System Architecture](#️-system-architecture)
- [🔄 Data & RAG Workflow](#-data--rag-workflow)
- [📁 Project Structure](#-project-structure)
- [🛠️ Tech Stack](#️-tech-stack)
- [🚀 Getting Started](#-getting-started)
  - [Prerequisites](#prerequisites)
  - [1. Environment Setup](#1-environment-setup)
  - [2. Python Backend Setup](#2-python-backend-setup)
  - [3. Node.js Backend Setup](#3-nodejs-backend-setup)
  - [4. Frontend Setup](#4-frontend-setup)
- [🔌 API Reference](#-api-reference)
  - [Node.js Backend APIs (Port 5000)](#nodejs-backend-apis-port-5000)
  - [Python AI Service APIs (Port 8000)](#python-ai-service-apis-port-8000)
- [✈️ Aviation Domain Context & Decoding](#️-aviation-domain-context--decoding)
- [📜 License](#-license)

---

## 📌 Overview

A **NOTAM** (*Notice to Airmen*) contains essential operational data concerning airspace closures, runway maintenance, navigation hazard warnings, or equipment outages. Traditional NOTAM bulletins are dense, heavy with uppercase shorthand contractions, and hard to quickly parse under time-pressured pre-flight planning conditions.

**AAI NOTAM Assistant** bridges this gap by combining modern Web UI design, microservices architecture, and Retrieval-Augmented Generation (RAG):

1. **📄 Automated PDF Bulletin Ingestion**: Upload multi-page official NOTAM PDFs with asynchronous background processing and stage tracking.
2. **🔤 AI Contraction Decoding**: Automatically batch-decodes cryptic aviation acronyms (e.g. `TWY C CLSD FOR MAINT`, `ILS GP OTS`, `OBST TOWER ERECTED`) into plain English.
3. **🧠 Persistent Vector Indexing**: Indexes chunked NOTAMs into **ChromaDB** using local `all-MiniLM-L6-v2` SentenceTransformer embeddings.
4. **💬 Interactive RAG AI Chat**: Powered by **Groq Llama 3.1 8B Instant** for ultra-fast, context-grounded Q&A with exact source citations and NOTAM numbers.
5. **📊 Modern Operations Dashboard**: Real-time stats, severity metrics (Critical 🚨, Warning ⚠️, Info ℹ️), location/ICAO filtering, bookmarks, and JWT Role-Based Access Control.

---

## ✨ Key Features

| Feature | Description |
| :--- | :--- |
| **🚀 Automated PDF Bulletin Ingestion** | Upload multi-page NOTAM PDFs with background parsing, text extraction via PyMuPDF, and live progress status polling. |
| **🔤 AI Contraction Decoder** | Uses LLM batch inference to translate dense ICAO/AAI abbreviations into readable operational text. |
| **🎯 Grounded RAG AI Assistant** | Ask natural language questions (e.g. *"Is Runway 09 closed at VIDP?"*) and get direct answers backed by official NOTAM numbers. |
| **📊 Visual Analytics & Filters** | Real-time chart visualizers powered by Recharts, breakdown by severity status, ICAO airport code, and operational status. |
| **🔖 Bookmarks & Saved Briefings** | Save high-priority NOTAMs to your personal briefcase for pre-flight pilot briefings and flight path planning. |
| **🔐 Role-Based Access Control (RBAC)** | JWT authentication with secure HTTP-only cookies supporting Pilots, Air Traffic Controllers, Dispatchers, and Admins. |
| **🌙 Dynamic Theme System** | Responsive dark and light design modes crafted with Tailwind CSS v3 and Lucide React icons. |

---

## 📸 Screenshots & UI Showcase

<div align="center">

### 📊 Real-Time Operations Dashboard & Analytics
*Filter NOTAMs by ICAO codes, severity levels, and operational status with interactive visualization charts.*

![Dashboard Preview](./assets/dashboard_preview.png)

<br/>

### 💬 RAG AI Assistant & Natural Language NOTAM Decoder
*Ask natural language questions to receive grounded answers with exact source citations and raw NOTAM text toggles.*

![Chat Assistant Preview](./assets/chat_preview.png)

</div>

---

## 🏗️ System Architecture

The application adopts a **microservice-oriented architecture** comprising three core tiers:

```mermaid
graph TD
    subgraph Frontend Tier ["🎨 Frontend Tier (React 19 + Tailwind CSS)"]
        UI["React Web Application (Port 3000)"]
        Router["React Router v7"]
        Theme["Dark / Light Design System"]
    end

    subgraph NodeBackend ["🚀 Node.js API Gateway (Port 5000)"]
        Server["Express.js Server"]
        Auth["JWT Auth & Cookie Middleware"]
        Mongo[("MongoDB / Mongoose DB")]
        Proxy["Axios Proxy Service"]
    end

    subgraph PythonAI ["🧠 Python AI & RAG Microservice (Port 8000)"]
        FastAPI["FastAPI App"]
        IngestEngine["PDF Loader & Text Splitter"]
        BatchDecoder["Groq LLM Batch Decoder"]
        Embedder["SentenceTransformers (all-MiniLM-L6-v2)"]
        VectorDB[("Chroma Vector Store")]
        RAGChain["Groq Llama 3.1 8B Instant RAG Chain"]
    end

    UI -->|REST API / Cookies| Server
    Server -->|Mongoose ODM| Mongo
    Server -->|Multipart File / HTTP Proxy| FastAPI
    FastAPI --> IngestEngine
    IngestEngine --> BatchDecoder
    BatchDecoder --> Embedder
    Embedder --> VectorDB
    FastAPI --> RAGChain
    RAGChain --> VectorDB
    RAGChain -->|Groq API| ExternalLLM["⚡ Groq Cloud (Llama 3.1 8B)"]
```

---

## 🔄 Data & RAG Workflow

The sequence below details the end-to-end processing pipeline from initial PDF ingestion to RAG query execution:

```mermaid
sequenceDiagram
    autonumber
    actor Pilot as 👨‍✈️ Pilot / User
    participant Frontend as 💻 React App (Port 3000)
    participant NodeAPI as 🚀 Node Gateway (Port 5000)
    participant PyAPI as 🧠 Python Service (Port 8000)
    participant PyPDF as 📄 PyMuPDF Parser
    participant Groq as ⚡ Groq AI (Llama 3.1 8B)
    participant VectorDB as 🗄️ ChromaDB Vector Store

    %% Phase 1: Upload Workflow
    rect rgb(15, 23, 42)
    note right of Pilot: Phase 1: PDF Bulletin Ingestion & Background Decoding
    Pilot->>Frontend: Upload NOTAM PDF Bulletin
    Frontend->>NodeAPI: POST /api/upload (Multipart PDF)
    NodeAPI->>PyAPI: Forward POST /upload to Python AI Service
    PyAPI-->>NodeAPI: Return Job ID & Status ('processing')
    NodeAPI-->>Frontend: Job Created (Polling enabled)
    
    note over PyAPI, VectorDB: Async Background Processing
    PyAPI->>PyPDF: Extract raw text & segment individual NOTAM chunks
    PyAPI->>Groq: Batch decode shorthand contractions
    Groq-->>PyAPI: Return decoded plain-English text
    PyAPI->>PyAPI: Enrich documents & generate dense vector embeddings
    PyAPI->>VectorDB: Upsert embedded vectors & metadata
    
    Frontend->>NodeAPI: GET /api/upload/status/:jobId
    NodeAPI->>PyAPI: Proxy status check
    PyAPI-->>Frontend: Job Status ('done')
    end

    %% Phase 2: RAG Query Workflow
    rect rgb(30, 41, 59)
    note right of Pilot: Phase 2: Natural Language RAG Query
    Pilot->>Frontend: Ask: "Which taxiways are closed at Mumbai airport?"
    Frontend->>NodeAPI: POST /api/chat/ask { question }
    NodeAPI->>PyAPI: Forward POST /ask to Python RAG Engine
    PyAPI->>VectorDB: Cosine similarity search (top_k = 5)
    VectorDB-->>PyAPI: Relevant NOTAM chunks & metadata
    PyAPI->>Groq: Prompt Llama 3.1 with question + retrieved NOTAM context
    Groq-->>PyAPI: Grounded answer with source citations & NOTAM numbers
    PyAPI-->>NodeAPI: JSON Response (Answer + Source References)
    NodeAPI-->>Frontend: Render AI Response & Citation Cards
    end
```

---

## 📁 Project Structure

```
notam-assistant/
├── 📁 frontend/                            # React 19 Client Application
│   ├── 📁 public/                          # Public assets & index.html template
│   └── 📁 src/
│       ├── 📁 components/                  # Reusable UI components
│       │   ├── 🧩 Navbar.jsx               # Header navigation & user profile
│       │   ├── 🧩 Sidebar.jsx              # App main navigation sidebar
│       │   ├── 🧩 ProtectedRoute.jsx       # Auth guard & RBAC route protector
│       │   └── 🧩 ThemeToggle.jsx          # Dark / Light theme toggle switch
│       ├── 📁 context/                     # React Auth & Theme Context Providers
│       ├── 📁 pages/                       # Main View Pages
│       │   ├── 🖥️ Dashboard.jsx            # System overview & stats widgets
│       │   ├── 📋 NotamFeed.jsx            # Searchable NOTAM feed & filters
│       │   ├── 💬 ChatAssistant.jsx        # Interactive RAG AI Chat interface
│       │   ├── 📈 Analytics.jsx            # Recharts analytics & metrics
│       │   ├── 🔖 Bookmarks.jsx            # Saved NOTAMs workspace
│       │   ├── 🔑 Login.jsx                # User login screen
│       │   ├── 📝 Signup.jsx               # User registration screen
│       │   └── ⚙️ Settings.jsx             # Profile preferences
│       ├── 📁 services/                    # Axios REST client API modules
│       ├── 📄 App.jsx                      # Main app routes & layout wrapper
│       └── 📄 index.css                    # Tailwind CSS configuration & tokens
│
├── 📁 node-backend/                        # Express.js API Gateway Service
│   ├── 📄 server.js                        # Express server entry point & Mongo connection
│   └── 📁 src/
│       ├── 📁 middleware/                  # JWT auth & error handling middlewares
│       ├── 📁 models/                      # Mongoose models (User, Notam, Bookmark)
│       ├── 📁 routes/                      # REST API Endpoints
│       │   ├── 🔗 auth.routes.js           # Signup, login, logout, me
│       │   ├── 🔗 notam.routes.js          # NOTAM fetch & metadata query
│       │   ├── 🔗 upload.routes.js         # File upload proxy to Python API
│       │   ├── 🔗 chat.routes.js           # RAG chat proxy to Python API
│       │   ├── 🔗 analytics.routes.js      # NOTAM analytics aggregations
│       │   └── 🔗 bookmark.routes.js       # Bookmark CRUD management
│       └── 📁 services/                    # Axios microservice proxy bridge
│
├── 📁 python-backend/                      # FastAPI Python AI & RAG Service
│   ├── 📄 main.py                          # FastAPI server & route handlers
│   ├── 📄 create_sample_pdf.py             # Utility generator for test PDF NOTAMs
│   ├── 📄 requirements.txt                 # Python PIP dependencies
│   └── 📁 src/
│       ├── ⚙️ config.py                    # Vector DB settings & Groq configs
│       ├── ⚙️ notam_processor.py           # Abbreviation decoder & batch worker
│       ├── ⚙️ pdf_loader.py                # PyMuPDF parser & chunk splitter
│       ├── ⚙️ rag_chain.py                 # Groq Llama RAG chain & prompt template
│       └── ⚙️ vector_store.py              # ChromaDB client & SentenceTransformers embeddings
│
└── 📄 README.md                            # Comprehensive project documentation
```

---

## 🛠️ Tech Stack

| Layer | Technology | Badge / Library | Description |
| :--- | :--- | :--- | :--- |
| **Frontend UI** | **React 19** | ![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black) | Component-driven user interface |
| | **Tailwind CSS** | ![Tailwind](https://img.shields.io/badge/Tailwind_CSS-v3-38B2AC?style=flat-square&logo=tailwindcss&logoColor=white) | Modern utility-first styling |
| | **Lucide Icons** | ![Lucide](https://img.shields.io/badge/Lucide-React-F54E00?style=flat-square&logo=react&logoColor=white) | Sleek SVG icon system |
| | **Recharts** | ![Recharts](https://img.shields.io/badge/Recharts-v2-22B5BF?style=flat-square&logo=chartdotjs&logoColor=white) | Interactive dashboard analytics charts |
| | **React Router** | ![React Router](https://img.shields.io/badge/React_Router-v7-CA4245?style=flat-square&logo=reactrouter&logoColor=white) | Client-side application routing |
| **API Gateway** | **Node.js** | ![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=flat-square&logo=nodedotjs&logoColor=white) | JavaScript server runtime |
| | **Express.js** | ![Express](https://img.shields.io/badge/Express-4.x-000000?style=flat-square&logo=express&logoColor=white) | Microservice gateway & routing |
| | **MongoDB** | ![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=flat-square&logo=mongodb&logoColor=white) | Database for users, metadata & bookmarks |
| | **JWT Auth** | ![JWT](https://img.shields.io/badge/JWT-Tokens-000000?style=flat-square&logo=jsonwebtokens&logoColor=white) | Secure HTTP-only cookie authentication |
| **Python AI Engine** | **FastAPI** | ![FastAPI](https://img.shields.io/badge/FastAPI-0.100+-009688?style=flat-square&logo=fastapi&logoColor=white) | Async Python AI microservice |
| | **Groq Cloud** | ![Groq](https://img.shields.io/badge/Groq-Llama%203.1-f05223?style=flat-square&logo=meta&logoColor=white) | Sub-second LLM inference framework |
| | **ChromaDB** | ![ChromaDB](https://img.shields.io/badge/ChromaDB-VectorDB-ff6600?style=flat-square&logo=databricks&logoColor=white) | Vector similarity search database |
| | **SentenceTransformers**| ![Embeddings](https://img.shields.io/badge/SentenceTransformers-all--MiniLM--L6--v2-blue?style=flat-square&logo=huggingface&logoColor=white) | Local vector embedding generator |
| | **PyMuPDF** | ![PyMuPDF](https://img.shields.io/badge/PyMuPDF-PDF_Parser-FF6F00?style=flat-square&logo=adobeacrobatreader&logoColor=white) | High performance PDF text segmenter |

---

## 🚀 Getting Started

Follow these step-by-step instructions to get the application up and running on your local machine.

### Prerequisites

Ensure you have the following tools installed:
- 🟢 **Node.js**: `v18.x` or higher & `npm`
- 🐍 **Python**: `v3.10` or higher & `pip`
- 🍃 **MongoDB**: Local MongoDB instance (`mongodb://localhost:27017`) or a free [MongoDB Atlas URI](https://www.mongodb.com/cloud/atlas)
- ⚡ **Groq API Key**: Free API key from the [Groq Cloud Console](https://console.groq.com/)

---

### 1. Environment Setup

#### 🐍 Python Backend (`python-backend/.env`)
Create a `.env` file in the `python-backend/` directory:
```env
GROQ_API_KEY=your_groq_api_key_here
PORT=8000
```

#### 🚀 Node.js Backend (`node-backend/.env`)
Create a `.env` file in the `node-backend/` directory:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/notam_db
JWT_SECRET=your_jwt_super_secret_key_change_me
PYTHON_SERVICE_URL=http://localhost:8000
```

---

### 2. Python Backend Setup

1. Open a terminal in `python-backend/`:
   ```bash
   cd python-backend
   ```
2. Create and activate a Python virtual environment:
   - **Windows (PowerShell)**:
     ```powershell
     python -m venv venv
     .\venv\Scripts\Activate.ps1
     ```
   - **macOS / Linux**:
     ```bash
     python3 -m venv venv
     source venv/bin/activate
     ```
3. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Start the FastAPI service:
   ```bash
   uvicorn main:app --reload --port 8000
   ```
   > 💡 *The Python AI microservice will run at `http://localhost:8000` (Interactive API docs at `http://localhost:8000/docs`).*

---

### 3. Node.js Backend Setup

1. Open a new terminal in `node-backend/`:
   ```bash
   cd node-backend
   ```
2. Install Node dependencies:
   ```bash
   npm install
   ```
3. Start the Express server in development mode:
   ```bash
   npm run dev
   ```
   > 💡 *The Node API server will run at `http://localhost:5000`.*  
   > 🔐 **Demo Account**: On startup, a default pilot account is automatically seeded:
   > - **Email**: `pilot.demo@aai.aero`
   > - **Password**: `Password123`

---

### 4. Frontend Setup

1. Open a new terminal in `frontend/`:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the React development server:
   ```bash
   npm start
   ```
4. Open your browser and navigate to `http://localhost:3000`.

---

## 🔌 API Reference

### Node.js Backend APIs (Port 5000)

| Method | Endpoint | Description | Auth |
| :---: | :--- | :--- | :---: |
| ![POST](https://img.shields.io/badge/POST-0284C7?style=for-the-badge) | `/api/auth/signup` | Register a new user account | ❌ |
| ![POST](https://img.shields.io/badge/POST-0284C7?style=for-the-badge) | `/api/auth/login` | Authenticate user & set JWT cookie | ❌ |
| ![POST](https://img.shields.io/badge/POST-0284C7?style=for-the-badge) | `/api/auth/logout` | Clear user authentication cookie | ❌ |
| ![GET](https://img.shields.io/badge/GET-16A34A?style=for-the-badge) | `/api/auth/me` | Fetch current logged-in user profile | ✅ |
| ![GET](https://img.shields.io/badge/GET-16A34A?style=for-the-badge) | `/api/notam` | Query paginated NOTAMs with search & filters | ✅ |
| ![POST](https://img.shields.io/badge/POST-0284C7?style=for-the-badge) | `/api/upload` | Upload NOTAM PDF bulletin (Proxied to Python) | ✅ |
| ![GET](https://img.shields.io/badge/GET-16A34A?style=for-the-badge) | `/api/upload/status/:jobId` | Poll background ingestion job status | ✅ |
| ![POST](https://img.shields.io/badge/POST-0284C7?style=for-the-badge) | `/api/chat/ask` | Submit natural language query to RAG Engine | ✅ |
| ![GET](https://img.shields.io/badge/GET-16A34A?style=for-the-badge) | `/api/analytics` | Retrieve stats, severity & ICAO distributions | ✅ |
| ![GET](https://img.shields.io/badge/GET-16A34A?style=for-the-badge) | `/api/bookmarks` | Retrieve user's saved NOTAM bookmarks | ✅ |
| ![POST](https://img.shields.io/badge/POST-0284C7?style=for-the-badge) | `/api/bookmarks/:notamId` | Toggle bookmark status for a NOTAM | ✅ |

---

### Python AI Service APIs (Port 8000)

| Method | Endpoint | Description |
| :---: | :--- | :--- |
| ![GET](https://img.shields.io/badge/GET-16A34A?style=for-the-badge) | `/health` | Service health status, total vector count & active source files |
| ![POST](https://img.shields.io/badge/POST-0284C7?style=for-the-badge) | `/upload` | Accept PDF upload, start async parsing & ChromaDB ingestion |
| ![GET](https://img.shields.io/badge/GET-16A34A?style=for-the-badge) | `/upload/status/{job_id}` | Check job execution stage and overall progress percentage |
| ![POST](https://img.shields.io/badge/POST-0284C7?style=for-the-badge) | `/ask` | Run Chroma vector search + Groq Llama 3.1 RAG chain query |
| ![GET](https://img.shields.io/badge/GET-16A34A?style=for-the-badge) | `/sources` | List all ingested PDF source documents |
| ![DELETE](https://img.shields.io/badge/DELETE-DC2626?style=for-the-badge) | `/clear` | Purge vector collection & clear search index in ChromaDB |

---

## ✈️ Aviation Domain Context & Decoding

NOTAMs strictly follow ICAO and Airports Authority of India (AAI) shorthand formats. Below are examples of how the AI Contraction Decoder converts complex aviation raw text into human-readable operational explanations:

| Severity | Raw Aviation NOTAM Text | Decoded Plain English Explanation |
| :---: | :--- | :--- |
| <span style="background-color:#EF4444; color:white; padding:2px 8px; border-radius:4px; font-weight:bold;">Critical 🚨</span> | `TWY 'C' CLSD FOR MAINT WEF 2407220400 TO 2407221200.` | **Taxiway 'C' is closed** for maintenance from **22 July 2024, 04:00 UTC** to **22 July 2024, 12:00 UTC**. |
| <span style="background-color:#F59E0B; color:white; padding:2px 8px; border-radius:4px; font-weight:bold;">Warning ⚠️</span> | `RWY 09/27 WIP. EXER CTN DRG LDG/TKOF.` | **Runway 09/27 has work in progress**. Exercise caution during landing and takeoff operations. |
| <span style="background-color:#EF4444; color:white; padding:2px 8px; border-radius:4px; font-weight:bold;">Critical 🚨</span> | `ILS GP RWY 28 OTS UFN.` | The **Instrument Landing System (ILS) Glide Path** for Runway 28 is **Out of Service** until further notice. |
| <span style="background-color:#3B82F6; color:white; padding:2px 8px; border-radius:4px; font-weight:bold;">Info ℹ️</span> | `OBST TOWER ERECTED AT PSN 2833N07706E HGT 150FT AGL LGTD.` | A **temporary tower obstacle** (height 150 ft Above Ground Level) has been erected at coordinates 28°33'N 77°06'E and is lighted. |

---

## 📜 License

This application is developed for the **Airports Authority of India (AAI)** NOTAM digitization initiative. Internal use and educational project distribution only.

<div align="center">

---

**Built with ❤️ for Aviation Safety & Innovation**  
*Airports Authority of India (AAI) • NOTAM Processing System*

</div>
