# Employee Management System (EMS)

This repository contains the Remote Employee Management System, a full-stack application with a FastAPI backend and a React/TypeScript frontend. It supports multi-tenancy (organizations, departments), role-based access control (Admin/Manager, Employee), employee onboarding, leave management, and automated test and QA integrations.

## Features
- **Multi-Tenant Architecture**: Isolate data by organization and department.
- **User Authentication**: Secure login, password hashing, and forced password changes on first login.
- **Leave Management System**: Custom leave types, leave requests, and approval workflows.
- **Agentic Workflows**: Integrated developer and QA agents in `.agents/` for automated code generation, review, and QA testing.

## Tech Stack
- **Backend**: Python, FastAPI, SQLite (SQLAlchemy)
- **Frontend**: React, TypeScript, Vite
- **AI Agents**: Custom multi-agent framework (`.agents` directory) with Backend, Frontend, Full Stack, and Git Manager agents.

## Getting Started

### Backend
1. Activate your base Anaconda environment (if applicable):
   ```bash
   source C:/Users/Zaid/anaconda3/Scripts/activate base
   ```
2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Run the development server:
   ```bash
   fastapi dev app/main.py
   ```

### Frontend
1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```

## Workflows & Agents
The `.agents` directory holds agent workflows and skills. You can prompt specific agents using the slash commands defined in `.agents/workflows` (e.g., `/backend`, `/frontend`, `/fullstack`, `/qa`, `/git`).
