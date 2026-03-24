# AI Learning Assistant Platform

The AI Learning Assistant is a full-stack, AI-driven educational platform that generates structured roadmaps, explanations, coding exercises, quizzes, and mini-projects dynamically based on your learning goals.

## Prerequisites

Before running the application, ensure you have the following installed:
- Node.js (v18 or higher recommended)
- PostgreSQL

---

## 🚀 Setup Instructions

### 1. Database Setup
1. Ensure your PostgreSQL server is running.
2. In the `server` directory, open the `.env` file and make sure your `DATABASE_URL` matches your local Postgres credentials.
   *(Default configuration relies on a database named `ai_productivity` with the schema `public`)*
3. Create the database in Postgres if it doesn't already exist.

### 2. Install Dependencies

Open a terminal and install dependencies for both the backend and frontend:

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

### 3. Initialize Prisma and the Database

In the `server` directory, run the following commands to synchronize the Prisma schema with your database and generate the Prisma Client:

```bash
cd server
npx prisma db push
npx prisma generate
```

### 4. Seed the Database

To interact with the dashboard, you need at least one learning track to enroll in. A seed script has been created to quickly add a "Full Stack Development" track.

Run this command inside the `server` directory:
```bash
npx tsx seed_track.ts
```

---

## 🏃 Running the Application

You will need two separate terminal windows—one for the backend and one for the frontend.

### Terminal 1: Start the Backend Server
```bash
cd server
npm run dev
```
*The server will start on `http://localhost:3000`.*

### Terminal 2: Start the Frontend Client
```bash
cd client
npm run dev
```
*The frontend will start on `http://localhost:5173`.*

---

## 🎮 Using the Platform

1. **Access the App**: Open your browser and navigate to `http://localhost:5173`.
2. **Register**: Create a new account on the registration page.
3. **Enroll**: On the Dashboard, find the "Full Stack Development" track in the right-hand panel and click "Enroll & generate roadmap". 
   *(Please allow 10-20 seconds for the Gemini AI to generate the complete curriculum.)*
4. **Learn**: Once the page updates, your "Today's learning plan" will display your first daily task. 
5. **AI Mentor**: Click the "AI Mentor" button at the top right of the dashboard at any time to chat with the built-in AI tutor.
