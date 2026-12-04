OmniSync – AI-Powered Personal Workspace

OmniSync is an AI-powered personal workspace designed to help users organize tasks, manage deadlines, track productivity, and interact with an intelligent assistant.

Features

- Dashboard: View total, pending, and completed tasks.
- Task Management: Create, complete, delete, and manage tasks.
- Task Priorities: Organize tasks by High, Medium, and Low priority.
- Due Dates: Assign deadlines and identify overdue tasks.
- Calendar: View tasks according to their due dates.
- Search and Filters: Find tasks and filter by completion status.
- AI Assistant: Use natural-language commands to create tasks.
- Local Storage: Preserve tasks in the browser.

Technology Stack

- React
- Vite
- JavaScript
- Node.js
- Graftcode
- Hypertube Node.js SDK

Graftcode Integration

OmniSync uses Graftcode to connect its AI assistant functionality.

The Graftcode receiver exposes the "OmniSyncAssistant" class with:

- "getWelcome()" – Returns the assistant welcome message.
- "processMessage(message)" – Processes user messages and identifies task-creation intents.

The Node.js backend communicates with the Graftcode runtime through WebSocket.

The React frontend communicates with the backend to send assistant messages and display results.

Project Structure

omnisync-graftcode/
├── backend/
│   ├── graft-receiver/
│   ├── index.js
│   └── package.json
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
├── .graftcode/
└── README.md

Running the Project

1. Start the Graftcode Gateway

Start the Graftcode Gateway using the receiver package configuration.

2. Start the Backend

cd backend
node index.js

Backend address: "http://localhost:5000"

3. Start the Frontend

Open another terminal:

cd frontend
npm run dev

Open the local Vite address displayed in the terminal.

Example Assistant Commands

- Add a task to finish my project tomorrow.
- Create a task to revise DBMS today.
- Add a task to study DSA tomorrow.

Project Goal

To build a unified productivity workspace that combines task management, calendar organization, and AI-powered task automation through Graftcode.