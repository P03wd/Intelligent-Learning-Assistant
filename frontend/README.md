# Intelligent Learning Assistant – Frontend

A React-based frontend for the **ArchintX AI-Powered Intelligent Learning Assistant**, an interactive platform designed to support students through AI-powered learning, coding assistance, document management, and personalized learning recommendations.

## Features

### 1. Authentication
- User registration and login.
- JWT-based authentication for secure API communication.
- Logout functionality.

### 2. AI Chatbot
- Interactive conversational AI chatbot.
- Context-aware follow-up questions.
- Conversation history management.
- Individual message deletion.
- Conversation deletion.

### 3. Document Management
- Upload learning materials in PDF, DOCX, and TXT formats.
- View uploaded document information.
- Preview and download uploaded documents.
- Delete uploaded documents.
- Ask questions based on uploaded course materials.

### 4. AI Coding Assistant
- Programming assistance for Python, C, C++, Java, and SQL.
- Code explanation.
- Debugging assistance.
- Programming examples.
- Practice questions with solutions and explanations.

### 5. Personalized Learning
- Personalized learning dashboard.
- Learning performance tracking.
- Weak-topic identification.
- Adaptive difficulty-level recommendations.
- Personalized practice questions based on learning performance.
- Answers and explanations for practice questions.

### 6. Dashboard
- Overview of learning activities.
- Document and conversation statistics.
- Learning performance insights.
- Quick access to application modules.

## Technology Stack

| Technology | Purpose |
|---|---|
| React | Frontend UI development |
| Vite | Development server and build tool |
| JavaScript | Application logic |
| React Router | Client-side navigation |
| Axios | Backend API communication |
| React Markdown | Rendering AI-generated Markdown responses |
| Remark GFM | GitHub Flavored Markdown support |
| Recharts | Data visualization |
| CSS | Styling and responsive UI |

## Project Structure

```text
frontend/
├── public/
├── src/
│   ├── pages/
│   │   ├── Chatbot.jsx
│   │   ├── CodingAssistant.jsx
│   │   ├── Dashboard.jsx
│   │   ├── Documents.jsx
│   │   └── PersonalizedLearning.jsx
│   ├── services/
│   │   └── api.js
│   ├── App.jsx
│   ├── App.css
│   └── main.jsx
├── .env
├── package.json
├── package-lock.json
└── README.md
```

## Installation and Setup

### Prerequisites

- Node.js
- npm
- Running FastAPI backend

### 1. Navigate to the Frontend Directory

```cmd
cd frontend
```

### 2. Install Dependencies

```cmd
npm install
```

### 3. Configure Environment Variables

Create a `.env` file inside the `frontend` directory:

```env
VITE_API_URL=http://127.0.0.1:8000
```

For production, configure `VITE_API_URL` with the deployed backend URL in the Vercel project environment variables.

### 4. Start the Development Server

```cmd
npm run dev
```

Open the application in your browser:

http://localhost:5173

## Production Build

To generate an optimized production build, run:

```cmd
npm run build
```

The generated production files are stored in the `dist/` directory.

To run the production build locally for preview:

```cmd
npm run preview
```

## Backend Integration

The frontend communicates with the FastAPI backend using Axios.

**Local Backend URL:**

http://127.0.0.1:8000

**API Documentation:**

http://127.0.0.1:8000/docs

The API service manages backend communication and automatically attaches the JWT access token to authenticated requests.

## Deployment

The frontend is deployed on Vercel.

**Live Application:**  
https://intelligent-learning-assistant-amber.vercel.app

**Backend API:**  
https://intelligent-learning-assistant-u0ad.onrender.com

The production frontend communicates with the deployed FastAPI backend through the configured API URL.

## Application Purpose

The Intelligent Learning Assistant provides an integrated learning environment where students can interact with AI, study uploaded course materials, improve programming skills, and receive personalized learning recommendations based on their performance.

