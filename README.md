# Application Tracker App

A full-stack job application tracking web application designed to help job seekers organize opportunities, track application stages, monitor upcoming deadlines, and manage their career pipeline in one clean, centralized workspace.

**Live Demo:** [https://career-tracker-27462043200.us-central1.run.app](https://career-tracker-27462043200.us-central1.run.app)

> **Note:** In-app AI features are currently inactive because an OpenAI API key is not configured in the deployment environment. All core tracking, pipeline management, deadline monitoring, and database persistence features work out of the box.

---

## Features

- **User Authentication:** Create an account and sign in securely using either a username or an email address.
- **Full Application Management:** Add, edit, move across stages, and delete job applications with ease.
- **Rich Opportunity Details:** Save direct job posting links, application deadlines, and personal notes for every opportunity.
- **Pipeline Overview & Deadline Alerts:** View real-time application counts broken down by stage and track deadlines due within the next 7 days.
- **Customizable Pipeline Stages:** Add, rename, and delete personal pipeline stages (e.g., *Saved*, *Applied*, *Interview*, *Offer*, *Rejected*) to match your individual job search workflow.
- **Persistent Storage:** All user accounts, custom stages, and job application records are stored reliably in a relational MySQL database.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React, Vite, JavaScript/TypeScript, CSS |
| **Backend** | Node.js, Express.js |
| **Database** | MySQL |
| **Local Environment** | Docker, Docker Compose |
| **Cloud Hosting** | Google Cloud Run |

---

## Getting Started (Local Development)

### Prerequisites

- [Docker](https://docs.docker.com/get-docker/) and [Docker Compose](https://docs.docker.com/compose/) installed on your machine
- *(Optional, if running without Docker)* [Node.js](https://nodejs.org/) (v18+) and a local [MySQL](https://dev.mysql.com/downloads/) server

---

### Option 1: Run with Docker Compose (Recommended)

Docker Compose spins up the React frontend, Express API, and MySQL database automatically.

1. **Clone the repository:**
   ```bash
   git clone [https://github.com/MarkoT385/ApplicationTrackerApp.git](https://github.com/MarkoT385/ApplicationTrackerApp.git)
   cd ApplicationTrackerApp
   ```

2. **Configure environment variables:**
   Create a `.env` file in the root directory (and/or inside `server/` depending on your compose setup) using the template in the [Environment Variables](#environment-variables) section below.

3. **Build and start the containers:**
   ```bash
   docker compose up --build
   ```

4. **Access the application:**
   - **Frontend:** `http://localhost:5173`
   - **Backend API:** `http://localhost:5000` (or the port configured in your `docker-compose.yml`)

5. **Stop the containers when finished:**
   ```bash
   docker compose down
   ```

---

### Option 2: Run Manually Without Docker

1. **Start your local MySQL server** and create a database (e.g., `career_tracker`).

2. **Set up and run the backend:**
   ```bash
   cd server
   npm install
   npm run dev
   ```

3. **Set up and run the frontend (in a new terminal):**
   ```bash
   cd client
   npm install
   npm run dev
   ```

4. Open `http://localhost:5173` in your browser.

---

## Environment Variables

Create a `.env` file with the following configuration values before running the app:

```env
# Server Configuration
PORT=5000
JWT_SECRET=your_super_secret_jwt_key

# MySQL Database Configuration
DB_HOST=db
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=career_tracker

# Frontend Configuration
VITE_API_URL=http://localhost:5000

# Optional: AI Features (Currently Inactive)
OPENAI_API_KEY=
```

---

## Deployment

This application is containerized and deployed on **Google Cloud Run** (`us-central1`), enabling automatic scaling and HTTPS access out of the box.

- **Production URL:** [https://career-tracker-27462043200.us-central1.run.app](https://career-tracker-27462043200.us-central1.run.app)

---

## How AI Assisted in Building This Project

AI tools were integrated throughout the software development lifecycle to accelerate planning, implementation, and troubleshooting:

- **Architecture & Sprint Planning (ChatGPT & Gemini):** Used to brainstorm core user stories, structure database schemas, organize development milestones, and plan UI/UX improvements.
- **Code Generation & Debugging (GitHub Copilot):** Used directly inside VS Code to scaffold React components, write Express API routes, refine SQL queries, and debug Docker and full-stack integration issues.

---

## Future Improvements

- **Enable AI Assistant Features:** Connect an active `OPENAI_API_KEY` to unlock AI-powered resume tailoring, skill extraction, and job description analysis.
