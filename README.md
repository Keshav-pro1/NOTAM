# AAI NOTAM Assistant

> **Intelligent Aviation Information & NOTAM Processing System**  
> An AI-powered Retrieval-Augmented Generation (RAG) platform designed for the **Airports Authority of India (AAI)** and aviation professionals (Pilots, Air Traffic Controllers, and Flight Dispatchers) to ingest, decode, search, and analyze complex Notices to Airmen (NOTAMs) using natural language.

---

## Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [System Architecture](#system-architecture)
- [Data & RAG Workflow](#data--rag-workflow)
- [Project Structure Diagram](#project-structure-diagram)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [1. Environment Setup](#1-environment-setup)
  - [2. Python Backend Setup](#2-python-backend-setup)
  - [3. Node.js Backend Setup](#3-nodejs-backend-setup)
  - [4. Frontend Setup](#4-frontend-setup)
- [API Reference](#api-reference)
  - [Node.js Backend APIs](#nodejs-backend-apis-port-5000)
  - [Python AI Service APIs](#python-ai-service-apis-port-8000)
- [Aviation Domain Context & Contraction Decoding](#aviation-domain-context--contraction-decoding)
- [License](#license)

---

## Overview

A **NOTAM** (Notice to Airmen) contains critical operational information regarding changes, hazards, or closures within airspace or at airports. Traditional NOTAM documents are dense, full of aviation shorthand, and difficult to scan under time-sensitive pre-flight planning conditions.

**AAI NOTAM Assistant** solves this challenge by:
1. **Ingesting PDF NOTAM Bulletins** published by aviation authorities.
2. **Automatically Decoding Aviation Shorthand** (e.g., `TWY C CLSD FOR MAINT`, `ILS GP OTS`, `OBST TOWER ERECTED`).
3. **Indexing NOTAM Chunks** into a persistent vector store (**ChromaDB**) using local embeddings (`all-MiniLM-L6-v2`).
4. **Providing a Smart AI Chat Interface** driven by **Groq Llama 3.1 8B Instant** to answer pilot queries strictly based on active NOTAMs.
5. **Offering a Modern Web Dashboard** with real-time analytics, filtering, bookmarking, and role-based access control.

---

## Key Features

- **Automated PDF Bulletin Ingestion**: Upload multi-page official NOTAM PDFs with asynchronous background processing and live status tracking.
- **AI Contraction Decoding**: Batch-decodes cryptic aviation acronyms into clear, human-readable explanations.
- **Retrieval-Augmented Generation (RAG) Chat**: Ask natural language questions (e.g., *"Is Runway 09 closed at VIDP?"*) and get grounded answers with source citations and NOTAM numbers.
- **Interactive Analytics & Dashboard**: Visual breakdowns of NOTAMs by severity (Critical, Warning, Info), location/ICAO code, and operational status.
- **Bookmark & Saved NOTAMs**: Save high-priority NOTAMs for flight routes or pre-flight briefings.
- **Secure Authentication & RBAC**: JWT-based authentication with role support for Pilots, ATC Officers, Dispatchers, and System Administrators.
- **Dynamic UI Theme**: Modern dark and light modes built with Tailwind CSS and Lucide icons.

---

## System Architecture

The application adopts a **microservice-oriented architecture** comprising three main tiers:

```mermaid
graph TD
    subgraph Frontend Tier ["Frontend Tier (React + Tailwind CSS)"]
        UI["React Web Application (Port 3000)"]
        Router["React Router v7"]
        Theme["Dark / Light Design System"]
    end

    subgraph NodeBackend ["Node.js API Gateway (Port 5000)"]
        Server["Express.js Server"]
        Auth["JWT Auth & Cookie Middleware"]
        Mongo["MongoDB / Mongoose DB"]
        Proxy["Axios Proxy Service"]
    end

    subgraph PythonAI ["Python AI & RAG Service (Port 8000)"]
        FastAPI["FastAPI App"]
        IngestEngine["PDF Loader & Text Splitter"]
        BatchDecoder["Groq LLM Batch Decoder"]
        Embedder["SentenceTransformers (all-MiniLM-L6-v2)"]
        VectorDB["Chroma Vector Store"]
        RAGChain["Groq Llama 3.1 8B Instant RAG Chain"]
    end

    UI <-->|REST API / Cookies| Server
    Server <-->|Mongoose ODM| Mongo
    Server <-->|Multipart File / HTTP Proxy| FastAPI
    FastAPI --> IngestEngine
    IngestEngine --> BatchDecoder
    BatchDecoder --> Embedder
    Embedder --> VectorDB
    FastAPI --> RAGChain
    RAGChain <--> VectorDB
    RAGChain <-->|Groq API| ExternalLLM["Groq Cloud (Llama 3.1 8B)"]
```

---

## Data & RAG Workflow

The end-to-end processing pipeline from raw PDF upload to intelligent query answering is illustrated below:

```mermaid
sequenceDiagram
    autonumber
    actor Pilot as Pilot / User
    participant Frontend as React App
    participant NodeAPI as Node Backend (Port 5000)
    participant PyAPI as Python Service (Port 8000)
    participant PyPDF as PyMuPDF / Parser
    participant Groq as Groq AI (Llama 3.1 8B)
    participant VectorDB as ChromaDB Vector Store

    %% Upload Workflow
    rect rgb(240, 248, 255)
    note right of Pilot: Phase 1: PDF Document Ingestion & Processing
    Pilot->>Frontend: Upload NOTAM PDF Bulletin
    Frontend->>NodeAPI: POST /api/upload (Multipart PDF)
    NodeAPI->>PyAPI: Forward POST /upload to Python Service
    PyAPI-->>NodeAPI: Return Job ID & Status ('processing')
    NodeAPI-->>Frontend: Job Created (Polling enabled)
    
    async PyAPI to VectorDB
        PyAPI->>PyPDF: Extract raw text & split into individual NOTAMs
        PyAPI->>Groq: Batch decode aviation contractions
        Groq-->>PyAPI: Return simplified NOTAM explanations
        PyAPI->>PyAPI: Enrich documents & generate embeddings (all-MiniLM-L6-v2)
        PyAPI->>VectorDB: Upsert embedded vectors & metadata into ChromaDB
    end
    
    Frontend->>NodeAPI: GET /api/upload/status/:jobId
    NodeAPI->>PyAPI: Proxy status check
    PyAPI-->>Frontend: Job Status ('done')
    end

    %% RAG Query Workflow
    rect rgb(255, 245, 238)
    note right of Pilot: Phase 2: Natural Language RAG Query
    Pilot->>Frontend: Ask: "Which taxiways are closed at Mumbai airport?"
    Frontend->>NodeAPI: POST /api/chat/ask { question }
    NodeAPI->>PyAPI: Forward POST /ask to Python RAG Engine
    PyAPI->>VectorDB: Perform cosine similarity search (top_k = 5)
    VectorDB-->>PyAPI: Return relevant NOTAM text chunks & metadata
    PyAPI->>Groq: Prompt Llama 3.1 with question + retrieved NOTAM context
    Groq-->>PyAPI: Grounded answer with source citations & NOTAM numbers
    PyAPI-->>NodeAPI: JSON Response (Answer + Source References)
    NodeAPI-->>Frontend: Display AI Response & Source Cards
    end
```

---

## Project Structure Diagram

```
notam-assistant/
├── frontend/                            # React Frontend Application
│   ├── public/                          # Public assets & HTML template
│   └── src/
│       ├── components/                  # Reusable UI components
│       │   ├── Navbar.jsx               # Navigation bar & theme switcher
│       │   ├── Sidebar.jsx              # Navigation sidebar
│       │   ├── ProtectedRoute.jsx       # Route protection & role guard
│       │   └── ThemeToggle.jsx          # Dark/Light mode toggle button
│       ├── context/                     # React Context providers (Auth, Theme)
│       ├── pages/                       # Main views
│       │   ├── Dashboard.jsx            # System overview & stats widget
│       │   ├── NotamFeed.jsx            # Searchable NOTAM feed & filter bar
│       │   ├── ChatAssistant.jsx        # Interactive RAG AI Chat interface
│       │   ├── Analytics.jsx            # Visual charts & severity distribution
│       │   ├── Bookmarks.jsx            # Saved NOTAMs workspace
│       │   ├── Login.jsx                # Authentication login screen
│       │   ├── Signup.jsx               # User registration screen
│       │   └── Settings.jsx             # User profile & preferences
│       ├── services/                    # Axios API instances & service functions
│       ├── App.jsx                      # Main app component & routes
│       └── index.css                    # Tailwind CSS imports & global styles
│
├── node-backend/                        # Express.js Node API Gateway
│   ├── server.js                        # Express server entry point & DB connection
│   └── src/
│       ├── middleware/                  # Auth & error handling middlewares
│       ├── models/                      # Mongoose schemas (User, Notam, Bookmark)
│       ├── routes/                      # API endpoint routes
│       │   ├── auth.routes.js           # Signup, login, logout, me
│       │   ├── notam.routes.js          # Fetch, filter, create NOTAM metadata
│       │   ├── upload.routes.js         # Proxy file uploads to Python API
│       │   ├── chat.routes.js           # Proxy RAG queries to Python API
│       │   ├── analytics.routes.js      # NOTAM stats & chart metrics aggregator
│       │   └── bookmark.routes.js       # Bookmark CRUD endpoints
│       └── services/                    # Internal Node logic & AI proxy bridge
│
├── python-backend/                      # FastAPI Python AI & RAG Microservice
│   ├── main.py                          # FastAPI application & route declarations
│   ├── create_sample_pdf.py             # Utility to generate test NOTAM PDFs
│   ├── requirements.txt                 # Python dependencies
│   └── src/
│       ├── config.py                    # Vector DB paths, model names, batch sizes
│       ├── notam_processor.py           # Abbreviation decoder & batch processor
│       ├── pdf_loader.py                # PyMuPDF parser & text splitter
│       ├── rag_chain.py                 # Groq Llama RAG chain prompt & execution
│       └── vector_store.py              # ChromaDB client & SentenceTransformers embeddings
│
└── README.md                            # Project documentation
```

---

## Tech Stack

| Domain | Technology / Library | Description |
| :--- | :--- | :--- |
| **Frontend UI** | **React 19** | Dynamic user interface library |
| | **Tailwind CSS v3** | Modern utility-first CSS design system |
| | **Lucide React** | Clean, responsive UI icons |
| | **Recharts** | Interactive charts for NOTAM analytics |
| | **React Router v7** | Client-side page routing |
| **Node API Gateway** | **Node.js & Express.js** | Backend API server (ES Modules) |
| | **MongoDB & Mongoose** | NoSQL Database for Users, Metadata & Bookmarks |
| | **JWT & Cookie-Parser** | Secure HTTP-only cookie authentication |
| | **Axios & Form-Data** | Proxy request forwarding to Python service |
| **Python AI Engine** | **FastAPI & Uvicorn** | High-performance Python async API framework |
| | **SentenceTransformers** | `all-MiniLM-L6-v2` for fast local vector embeddings |
| | **ChromaDB** | Vector Store for cosine similarity search |
| | **Groq Cloud API** | Ultra-fast inference with `llama-3.1-8b-instant` |
| | **PyMuPDF / pdfplumber** | Robust PDF text extraction & NOTAM segmentation |

---

## Getting Started

Follow these step-by-step instructions to get the application running locally on your machine.

### Prerequisites

Ensure you have the following installed:
- **Node.js** (v18.x or higher) & `npm`
- **Python** (v3.10 or higher) & `pip`
- **MongoDB** (Local instance on `mongodb://localhost:27017` or MongoDB Atlas URI)
- **Groq API Key** (Get a free key from [Groq Console](https://console.groq.com/))

---

### 1. Environment Setup

#### Python Backend (`python-backend/.env`)
Create a `.env` file inside the `python-backend` folder:
```env
GROQ_API_KEY=your_groq_api_key_here
PORT=8000
```

#### Node.js Backend (`node-backend/.env`)
Create a `.env` file inside the `node-backend` folder:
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
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Start the FastAPI service:
   ```bash
   uvicorn main:app --reload --port 8000
   ```
   *The Python AI server will run at `http://localhost:8000` (Docs available at `http://localhost:8000/docs`).*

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
   *The Node API server will run at `http://localhost:5000`.*
   > **Note**: On startup, a default demo pilot account is automatically seeded if MongoDB is connected:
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
4. Access the web interface at `http://localhost:3000`.

---

## API Reference

### Node.js Backend APIs (Port 5000)

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/signup` | Register a new user account | No |
| `POST` | `/api/auth/login` | Authenticate user & set JWT cookie | No |
| `POST` | `/api/auth/logout` | Clear auth cookie | No |
| `GET` | `/api/auth/me` | Fetch current logged-in user details | Yes |
| `GET` | `/api/notam` | Retrieve paginated NOTAMs with search & filters | Yes |
| `POST` | `/api/upload` | Upload NOTAM PDF file (Proxies to Python) | Yes |
| `GET` | `/api/upload/status/:jobId` | Poll upload & parsing job status | Yes |
| `POST` | `/api/chat/ask` | Send query to RAG engine (Proxies to Python) | Yes |
| `GET` | `/api/analytics` | Fetch NOTAM stats, location distributions & severity | Yes |
| `GET` | `/api/bookmarks` | Fetch user's saved NOTAMs | Yes |
| `POST` | `/api/bookmarks/:notamId` | Toggle bookmark status for a NOTAM | Yes |

---

### Python AI Service APIs (Port 8000)

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/health` | Service health status, total ingested chunks & source files |
| `POST` | `/upload` | Accept PDF upload, start async extraction & vector ingestion |
| `GET` | `/upload/status/{job_id}` | Check background ingestion progress & stage details |
| `POST` | `/ask` | Execute RAG similarity search & query Groq Llama 3.1 model |
| `GET` | `/sources` | List all processed PDF source documents |
| `DELETE` | `/clear` | Purge vector collection in ChromaDB |

---

## Aviation Domain Context & Contraction Decoding

NOTAMs follow ICAO and AAI formatting standards. Below are common examples of how the AI decoder converts complex shorthand into plain language:

| Raw Aviation NOTAM Text | Decoded Plain English Explanation |
| :--- | :--- |
| `TWY 'C' CLSD FOR MAINT WEF 2407220400 TO 2407221200.` | **Taxiway 'C' is closed** for maintenance from **22 July 2024, 04:00 UTC** to **22 July 2024, 12:00 UTC**. |
| `RWY 09/27 WIP. EXER CTN DRG LDG/TKOF.` | **Runway 09/27 has work in progress**. Exercise caution during landing and takeoff operations. |
| `ILS GP RWY 28 OTS UFN.` | The **Instrument Landing System (ILS) Glide Path** for Runway 28 is **Out of Service** until further notice. |
| `OBST TOWER ERECTED AT PSN 2833N07706E HGT 150FT AGL LGTD.` | A **temporary tower obstacle** (height 150 ft Above Ground Level) has been erected at coordinates 28°33'N 77°06'E and is lighted. |

---

## License

This project is built for the **Airports Authority of India (AAI)** NOTAM digitization initiative. Internal use and educational project distribution only.
