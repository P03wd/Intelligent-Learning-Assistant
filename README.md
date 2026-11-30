# AI-Powered Intelligent Learning Assistant

An AI-powered learning platform developed for **ArchintX** that helps learners understand course materials, receive programming assistance, and improve their learning experience through personalized recommendations and performance tracking.

The Intelligent Learning Assistant combines conversational AI, Retrieval-Augmented Generation (RAG), coding assistance, and adaptive learning features in one integrated platform.

## Features

### 1. AI Learning Chatbot

- Answers questions using uploaded learning materials.
- Maintains conversational context and chat history.
- Supports contextual follow-up questions.
- Integrates with Groq Large Language Models (LLMs).
- Provides source references for retrieved information.
- Avoids generating unsupported answers when relevant information is unavailable.
- Maintains separate conversations for individual users.
- Supports conversation history management.
- Allows selection-based deletion of conversations and individual messages.

### 2. Document Management and Retrieval-Augmented Generation (RAG)

- Supports PDF, DOCX, and TXT document uploads.
- Extracts and processes text from uploaded documents.
- Splits document content into overlapping text chunks.
- Generates vector embeddings using FastEmbed and the `all-MiniLM-L6-v2` model.
- Stores and retrieves vector embeddings using FAISS.
- Filters document retrieval according to authenticated user ownership.
- Generates answers grounded in uploaded course materials.
- Supports document preview, download, and deletion.

### 3. AI Coding Assistant

Provides programming assistance across multiple languages:

- Python
- C
- C++
- Java
- SQL

Key capabilities:

- Explains programming concepts and code.
- Identifies coding errors and suggests corrections.
- Generates programming examples.
- Creates practice questions with answers and explanations.
- Supports different programming assistance tasks, including explanation, debugging, example generation, and practice.

*Note: The coding assistant provides AI-generated suggestions and does not execute or compile submitted code.*

### 4. Personalized Learning

- Records quiz and exercise performance.
- Maintains user-specific learning performance history.
- Identifies weak topics based on performance.
- Recommends relevant learning activities.
- Determines beginner, intermediate, and advanced learning levels.
- Adapts practice difficulty based on learning performance.
- Generates personalized practice questions with answers and explanations.
- Tracks learning progress over time.

### 5. Dashboard

- Provides an overview of learning activities.
- Displays document and conversation statistics.
- Presents learning performance insights.
- Offers quick access to the application's major modules.

### 6. Authentication and User Management

- User registration and login.
- Password hashing using Argon2.
- JWT-based authentication.
- Protected API endpoints.
- User-specific document management.
- Isolated conversation and learning-performance data.
- Authenticated access to application features.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React, Vite, JavaScript |
| UI Navigation | React Router |
| API Communication | Axios |
| Markdown Rendering | React Markdown, Remark GFM |
| Data Visualization | Recharts |
| Backend | Python, FastAPI |
| LLM Integration | Groq API |
| LLM Model | `openai/gpt-oss-120b` |
| Embeddings | FastEmbed, ONNX Runtime |
| Embedding Model | `sentence-transformers/all-MiniLM-L6-v2` |
| Vector Database | FAISS |
| Relational Database | Neon PostgreSQL |
| ORM | SQLAlchemy |
| Authentication | JWT, Argon2 |
| PDF Processing | PyMuPDF |
| DOCX Processing | python-docx |
| API Testing | Pytest, FastAPI TestClient |

## System Architecture

The application follows a frontend-backend architecture with separate components for authentication, document processing, AI interactions, retrieval, and personalized learning.

```text
                   USER
                     |
                     v
          REACT FRONTEND (VITE)
                     |
                     v
             FASTAPI BACKEND
                     |
        +------------+------------+
        |            |            |
        v            v            v
   Authentication  Document    AI Coding
      Module       Management  Assistant
        |            |            |
        |            v            |
        |       Document          |
        |       Processing        |
        |            |            |
        |            v            |
        |       FastEmbed         |
        |            |            |
        |            v            |
        |          FAISS          |
        |            |            |
        |            v            |
        |       RAG Retrieval     |
        |            |            |
        |            v            |
        |        Groq LLM         |
        |                         |
        +------------+------------+
                     |
                     v
            Personalized Learning
                     |
                     v
              NEON POSTGRESQL
```

### Architecture Overview

- **Frontend:** Provides the user interface for chatbot interactions, document management, coding assistance, and personalized learning.
- **Backend:** Handles API requests, authentication, business logic, and communication between application components.
- **Document Processing:** Extracts document content and prepares it for embedding and retrieval.
- **RAG Pipeline:** Retrieves relevant document chunks and provides contextual information to the LLM.
- **Groq Integration:** Generates conversational answers and programming assistance.
- **Database:** Stores user accounts, documents, conversations, messages, and learning-performance records.
- **FAISS:** Supports vector-based similarity search for document retrieval.

## Project Structure

```text
Intelligent-Learning-Assistant/
│
├── backend/
│   ├── api/
│   │   ├── auth.py
│   │   ├── chat.py
│   │   ├── coding.py
│   │   ├── documents.py
│   │   └── personalization.py
│   │
│   ├── coding_assistant/
│   ├── document_processor/
│   ├── embeddings/
│   ├── personalization/
│   ├── rag/
│   ├── tests/
│   │
│   ├── config.py
│   ├── database.py
│   ├── dependencies.py
│   ├── main.py
│   ├── models.py
│   └── security.py
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── App.css
│   ├── package.json
│   └── README.md
│
├── requirements.txt
├── .gitignore
├── start_project.bat
└── README.md
```

## Installation and Setup

### Prerequisites

Make sure the following are installed:

- Python 3.13
- Node.js and npm
- PostgreSQL database (Neon PostgreSQL recommended)
- Groq API key
- Git

### 1. Clone the Repository

```cmd
git clone https://github.com/P03wd/Intelligent-Learning-Assistant.git
cd Intelligent-Learning-Assistant
```

### 2. Create and Activate Python Virtual Environment

From the project root directory:

```cmd
python -m venv venv
venv\Scripts\activate
```

### 3. Install Backend Dependencies

```cmd
pip install -r requirements.txt
```

### 4. Configure Environment Variables

Create a `.env` file in the project root directory.

```env
GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=openai/gpt-oss-120b

DATABASE_URL=your_postgresql_connection_string

JWT_SECRET_KEY=your_secure_random_secret
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

APP_NAME=ArchintX Intelligent Learning Assistant
APP_ENV=development
DEBUG=True

EMBEDDING_MODEL=sentence-transformers/all-MiniLM-L6-v2
VECTOR_DB_PATH=vector_store
```

Replace the placeholder values with your actual credentials and configuration.

**Important:** Keep API keys, database credentials, and JWT secrets private. Never commit `.env` files to GitHub.

### 5. Configure Frontend Environment Variables

Create a `.env` file inside the `frontend/` directory.

```env
VITE_API_URL=http://127.0.0.1:8000
```

This configures the frontend to communicate with the local FastAPI backend.

### 6. Start the Backend Server

From the project root, activate the virtual environment and run:

```cmd
cd backend
..\venv\Scripts\python.exe -m uvicorn main:app --reload --port 8000
```

The backend will be available at:

- **Backend URL:** http://127.0.0.1:8000
- **Swagger API Documentation:** http://127.0.0.1:8000/docs
- **Health Check:** http://127.0.0.1:8000/health

### 7. Start the Frontend Server

Open a separate terminal and navigate to the project directory:

```cmd
cd frontend
npm install
npm run dev
```

Open the application:

http://localhost:5173

The frontend and backend should both be running to use the complete application.

Alternatively, use `start_project.bat` from the project root if configured for your local environment.

## API Modules

The FastAPI backend provides REST API endpoints organized into the following modules.

| Module | Main Functionality |
|---|---|
| Authentication | Registration, login, and current-user information |
| Chat | AI questions, conversational context, chat history, and message management |
| Documents | Upload, list, preview, download, and delete documents |
| Coding Assistant | Code explanation, debugging, examples, and practice |
| Personalized Learning | Performance tracking, adaptive levels, recommendations, and practice generation |

### API Documentation

FastAPI automatically provides interactive API documentation through Swagger UI.

Local documentation:

http://127.0.0.1:8000/docs

Deployed API:

https://intelligent-learning-assistant-u0ad.onrender.com/docs

## Database Design

The application uses Neon PostgreSQL with SQLAlchemy ORM for persistent data storage.

The main database models include:

| Model | Purpose |
|---|---|
| User | Stores user account and authentication information |
| Document | Stores uploaded document metadata and ownership |
| DocumentChunk | Stores processed document chunks and associated metadata |
| Conversation | Maintains user-specific chat conversations |
| ChatMessage | Stores individual conversation messages |
| LearningPerformance | Records user learning and assessment performance |

User ownership is maintained across application data to support separate user experiences and protected access.

## RAG Workflow

The Retrieval-Augmented Generation pipeline enables the chatbot to answer questions using uploaded course materials.

### Processing Workflow

1. **Document Upload:** The user uploads a PDF, DOCX, or TXT document.
2. **Text Extraction:** The backend extracts and processes the document text.
3. **Text Chunking:** The extracted content is divided into overlapping chunks.
4. **Embedding Generation:** FastEmbed generates vector embeddings using the `all-MiniLM-L6-v2` model.
5. **Vector Storage:** FAISS stores the generated embeddings for similarity-based retrieval.
6. **Question Processing:** The user's question is prepared for contextual retrieval.
7. **Similarity Search:** Relevant document chunks are retrieved while applying authenticated user ownership filters.
8. **LLM Generation:** Retrieved context is provided to Groq to generate a grounded response.
9. **Source References:** Relevant source information is returned with the answer.

The chatbot prioritizes uploaded learning materials and avoids inventing answers when the retrieved information does not support a response.

## Testing

### Backend Tests

Run the backend test suite from the project root:

```cmd
venv\Scripts\python.exe -m pytest
```

### Python Compilation Check

To verify backend Python syntax:

```cmd
venv\Scripts\python.exe -m compileall backend
```

### Frontend Production Build

Navigate to the frontend directory:

```cmd
cd frontend
npm run build
```

The optimized production build is generated in:

```text
frontend/dist/
```

## Deployment

The application is deployed using Vercel for the frontend and Render for the backend, with Neon PostgreSQL for database storage.

| Component | Platform | URL |
|---|---|---|
| Frontend | Vercel | [Live Application](https://intelligent-learning-assistant-amber.vercel.app) |
| Backend | Render | [Backend API](https://intelligent-learning-assistant-u0ad.onrender.com) |
| API Documentation | FastAPI | [Swagger UI](https://intelligent-learning-assistant-u0ad.onrender.com/docs) |
| Database | Neon PostgreSQL | Managed PostgreSQL |

### Production Configuration

- Configure `VITE_API_URL` in the Vercel project environment variables with the deployed backend URL.
- Configure Groq credentials, database connection details, and JWT settings in the backend deployment environment.
- Configure backend CORS settings to allow the deployed frontend origin.

## Current Limitations

- Scanned PDFs requiring OCR are not supported by the current document-processing workflow.
- The coding assistant does not execute or compile submitted code.
- AI-generated answers and programming suggestions depend on the quality of the supplied context and should be reviewed before use.

## Project Goal

The goal of the Intelligent Learning Assistant is to provide an integrated, AI-powered learning environment that makes education more interactive and personalized.

By combining document-based question answering, conversational AI, programming assistance, and performance-based recommendations, the platform helps learners understand their course materials, strengthen programming skills, and track their learning progress.

---

**Developed as part of the ArchintX AI Engineering Project.**