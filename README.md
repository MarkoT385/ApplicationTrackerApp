Application Tracker App

A clean, full-stack web application designed to help job seekers organize, track, and manage every step of their job search in one private workspace.

Live Demo: Application Tracker on Google Cloud

Note on AI Features: Any AI-powered features built into the application are currently inactive because an OpenAI API key is not configured. All core tracking, pipeline management, and dashboard features work as expected.

Table of Contents

Features

Tech Stack

Prerequisites

Local Development Setup

Environment Variables

Project Structure

Deployment

How AI Assisted in Development

Future Improvements

License

Features

User Authentication: Create a personal account and sign in securely using either your username or email address.

Full Application Management: Add, edit, move across stages, and delete job applications effortlessly.

Detailed Opportunity Tracking: Save direct job posting links, application/interview deadlines, and custom notes for every role.

 Dashboard: View real-time application counts broken down by pipeline stage and monitor deadlines due within the next 7 days.

Customizable Pipeline Stages: Tailor your workflow by adding, renaming, or deleting personal pipeline stages (e.g., Saved, Applied, Interview, Offer, Rejected).

Persistent Storage: All user accounts, custom stages, and application records are reliably stored in a persistent MySQL database.

Tech Stack

Frontend: React, Vite, CSS / Tailwind CSS

Backend: Node.js, Express.js (REST API)

Database: MySQL

Local Environment & Containerization: Docker & Docker Compose

Cloud Hosting: Google Cloud (Cloud Run)

Prerequisites

Before running the project locally, make sure you have the following installed on your machine:

Docker & Docker Compose (Recommended)

Node.js (v18+ if running services outside of Docker)

Git

Local Development Setup

Option 1: Using Docker Compose (Recommended)

Running the app with Docker Compose automatically spins up the React frontend, Express API, and MySQL database together.

Clone the repository:

git clone https://github.com/your-username/application-tracker-app.git
cd application-tracker-app


Configure environment variables:
Copy the example environment file and update any values if needed:

cp .env.example .env


Build and start the containers:

docker compose up --build


Access the application:

Frontend: http://localhost:5173

Backend API: http://localhost:5000 (or your configured API port)

To stop the containers, press Ctrl + C or run:

docker compose down


Option 2: Running Manually Without Docker

Start your local MySQL server and create a database (e.g., career_tracker).

Start the Backend API:

cd server
npm install
npm run dev


Start the Frontend:

cd client
npm install
npm run dev


Environment Variables

Create a .env file in the root directory (and/or inside server/ and client/ depending on your setup) with the following variables:

# Database Configuration
MYSQL_HOST=db
MYSQL_PORT=3306
MYSQL_DATABASE=career_tracker
MYSQL_USER=app_user
MYSQL_PASSWORD=your_secure_password
MYSQL_ROOT_PASSWORD=your_root_password

# Backend Configuration
PORT=5000
JWT_SECRET=your_jwt_secret_key

# Frontend Configuration
VITE_API_URL=http://localhost:5000



Deployment

This application is containerized and deployed on Google Cloud (using Google Cloud Run for scalable serverless hosting and a managed database connection).

Live URL: https://career-tracker-27462043200.us-central1.run.app

How AI Assisted in Development

Planning & UI/UX Direction (ChatGPT & Gemini): Used for initial system architecture planning, database schema brainstorming, feature ideas, color palette exploration 

Implementation & Debugging (GitHub Copilot): Used inside the IDE to assist with writing code, refactoring components, implementing styling updates, and debugging API/database integration issues.
