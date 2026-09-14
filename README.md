# 🎯 AI Learning Assistant Platform

A full-stack, AI-powered educational and adaptive learning platform designed to generate personalized learning roadmaps, interactive explanations, coding exercises, diagnostic assessments, and AI tutoring based on individual student learning goals.

Built with **React 18, TypeScript, & Tailwind CSS** on the frontend, **Node.js, Express, TypeScript, & Prisma ORM (PostgreSQL)** on the backend, and integrated with multi-provider AI SDKs (**Google Gemini**, **Groq**, and **OpenAI**).

---

## 🌟 Key Features

### 🗺️ Adaptive Learning Roadmaps
- **Dynamic Track Curriculum**: Generates structured, step-by-step topic roadmaps tailored to specific tracks (e.g., Full Stack Development, Data Science, AI/ML).
- **Daily Learning Tasks**: Sequential unlock system for daily modules, topic lessons, and practical exercises.
- **Progress Tracking**: Real-time tracking of completed tasks, active tracks, and overall mastery percentages.

### 💬 Interactive AI Tutor & Mentor
- **AI Conversation Hub**: Built-in chat assistant powered by LLMs for instant concept explanations and guidance.
- **Context-Aware Memory**: Persists conversation history and learner memory across learning sessions.
- **Diagnostic Assessments**: Personalized diagnostic tests to gauge baseline knowledge and recommend tailored entry points.

### 📝 Quizzes, Coding & Project Submissions
- **Dynamic Quiz Generation**: Automatically generated quizzes per topic with automated grading (`PASSED`, `FAILED`).
- **Live Coding Exercises**: Interactive coding challenges with submission evaluation and detailed feedback.
- **Mini-Projects**: Hands-on projects with submission workflows and status tracking (`SUBMITTED`, `UNDER_REVIEW`, `APPROVED`).

### 📊 Analytics & Learner Mastery
- **Skill Tree & Mastery Records**: Micro-level tracking of skill competencies across beginner, intermediate, and advanced levels.
- **Learning Events & Recommendations**: Real-time logging of user activity and automated learning recommendations.
- **Multi-Provider AI Resilience**: Integrated fallback across Google Gemini (`@google/genai`), Groq (`groq-sdk`), and OpenAI.

---

## 🛠️ Tech Stack

### Frontend
| Component | Technology | Description |
| :--- | :--- | :--- |
| **Framework** | **React 18** | UI library with TypeScript |
| **Build Tool** | **Vite 5** | High-performance dev server & HMR |
| **Styling** | **Tailwind CSS 3** | Utility-first CSS framework with PostCSS & Autoprefixer |
| **Routing** | **React Router v6** | Single Page Application (SPA) routing |
| **Markdown** | **React Markdown** | Rendering AI tutor responses & GFM formatted text |

### Backend
| Component | Technology | Description |
| :--- | :--- | :--- |
| **Runtime & Server** | **Node.js & Express** | RESTful API framework written in TypeScript |
| **Database ORM** | **Prisma ORM 5** | Type-safe schema definition and query builder |
| **Database** | **PostgreSQL** | Relational database engine |
| **Authentication** | **JWT & Bcrypt** | Secure password hashing and token management |
| **AI Integration** | **Google Gemini, Groq, OpenAI** | Multi-provider AI SDK integrations |
| **Security & Rate Limiting** | **Helmet & Express Rate Limit** | HTTP header protection and rate limiting |

---

## 📁 Project Architecture

```
AI_Learning/
├── client/                     # React + Vite Frontend
│   ├── src/
│   │   ├── components/         # Navigation, AI Chat, Dashboard UI elements
│   │   ├── pages/              # Dashboard, Track Detail, Practice, Auth pages
│   │   ├── context/            # Auth and Global State providers
│   │   ├── services/           # Axios API services
│   │   ├── App.tsx             # Main router & app layout
│   │   └── main.tsx            # Entry point
│   ├── public/                 # Static web assets
│   ├── package.json            # Frontend dependencies & build scripts
│   └── vite.config.ts          # Vite configuration
│
├── server/                     # Node.js + Express + Prisma Backend
│   ├── prisma/
│   │   └── schema.prisma       # Database models (User, Track, Task, Quiz, Submission, LearnerProfile)
│   ├── src/
│   │   ├── ai/                 # AI service clients (Gemini, Groq, OpenAI)
│   │   ├── controllers/        # Route controllers (Auth, Track, Task, AI, Learning, etc.)
│   │   ├── middlewares/        # Error handling, Auth verification, Rate limiting
│   │   ├── routes/             # API Endpoint definitions
│   │   ├── services/           # Business logic & Prisma queries
│   │   ├── app.ts              # Express application setup
│   │   └── server.ts           # HTTP server entrypoint
│   ├── seed_track.ts           # Track seeding script
│   ├── package.json            # Backend dependencies
│   └── tsconfig.json           # TypeScript configuration
│
└── README.md                   # Project documentation
```

---

## ⚡ API Endpoints Overview

All backend REST API endpoints are hosted under `/api`:

| Module | Route Endpoint | Method | Description |
| :--- | :--- | :--- | :--- |
| **Auth** | `/api/auth/register` | `POST` | Register a new user (`STUDENT` or `ADMIN`) |
| **Auth** | `/api/auth/login` | `POST` | Authenticate user and issue JWT token |
| **Auth** | `/api/auth/profile` | `GET` | Retrieve current authenticated user profile |
| **Learning** | `/api/learning/diagnostic` | `GET / POST` | Fetch or submit diagnostic placement tests |
| **Learning** | `/api/learning/mastery` | `GET` | View skill mastery levels and learner profiles |
| **Learning** | `/api/learning/tutor` | `POST` | Send queries to AI Tutor with persistent memory |
| **Tracks** | `/api/tracks` | `GET / POST` | List available learning tracks or generate new ones |
| **Tracks** | `/api/tracks/:id/enroll` | `POST` | Enroll user in track & generate roadmap |
| **Tasks** | `/api/tasks` | `GET` | Fetch daily learning tasks and topic details |
| **Tasks** | `/api/tasks/:id/unlock` | `POST` | Complete & unlock next daily learning task |
| **AI** | `/api/ai/chat` | `POST` | Directly interact with AI tutor for explanation |
| **Practice** | `/api/practice/quiz` | `GET / POST` | Generate and submit topic quizzes |
| **Submissions**| `/api/submissions/coding` | `POST` | Submit code for automated AI evaluation |
| **Progress** | `/api/progress` | `GET` | Retrieve user progress metrics and analytics |
| **Health** | `/health`, `/health/db`, `/health/ai` | `GET` | Server, database, and AI health check endpoints |

---

## 🚀 Getting Started

### Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm** or **yarn**
- **PostgreSQL**: Local or hosted database instance

---

### 1️⃣ Database Setup & Configuration

1. Ensure your PostgreSQL server is running.
2. Create a PostgreSQL database (default name: `ai_productivity_db`).
3. Create a `.env` file in the `server` directory based on `.env.example`:

```env
PORT=3000
NODE_ENV=development
CLIENT_URL=http://localhost:5173

DATABASE_URL=postgresql://postgres:password@localhost:5432/ai_productivity_db?schema=public

JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRES_IN=7d

AI_SERVICE_API_KEY=your_gemini_or_groq_api_key
```

4. Create a `.env` file in the `client` directory based on `.env.example`:

```env
VITE_API_URL=http://localhost:3000/api
VITE_ENABLE_AI_FEATURES=true
```

---

### 2️⃣ Install Dependencies

**Backend:**
```bash
cd server
npm install
```

**Frontend:**
```bash
cd client
npm install
```

---

### 3️⃣ Initialize Prisma Database & Seed Data

In the `server` directory, run the following commands to push the database schema and seed the initial track data:

```bash
cd server
npx prisma db push
npx prisma generate
npx tsx seed_track.ts
```

---

### 4️⃣ Run Development Servers

Open two terminal windows:

**Terminal 1 (Backend Server):**
```bash
cd server
npm run dev
```
*Backend API runs at `http://localhost:3000`.*

**Terminal 2 (Frontend Client):**
```bash
cd client
npm run dev
```
*Frontend application runs at `http://localhost:5173`.*

---

## ⚙️ Environment Variables Reference

### Backend (`server/.env`)
| Variable | Default Value | Description |
| :--- | :--- | :--- |
| `PORT` | `3000` | Express server port |
| `NODE_ENV` | `development` | Node environment mode |
| `CLIENT_URL` | `http://localhost:5173` | Allowed CORS origin for frontend |
| `DATABASE_URL` | `postgresql://...` | PostgreSQL connection string with schema parameter |
| `JWT_SECRET` | `super_secret_jwt_key` | Secret key for signing JWT tokens |
| `JWT_EXPIRES_IN` | `7d` | Token validity duration |
| `AI_SERVICE_API_KEY` | `your_api_key` | API Key for Gemini, Groq, or OpenAI services |

### Frontend (`client/.env`)
| Variable | Default Value | Description |
| :--- | :--- | :--- |
| `VITE_API_URL` | `http://localhost:3000/api` | Base URL for backend API requests |
| `VITE_ENABLE_AI_FEATURES` | `true` | Toggle AI mentor and exercise generation features |

---

## 📜 License

This project is open-source and available under the [MIT License](LICENSE).
