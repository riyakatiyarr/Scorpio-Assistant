# Scorpio - Voice Assistant

Scorpio is a powerful voice assistant that combines a modern React frontend with a robust Python backend. It features real-time voice interaction, smart task management, and a wide range of conversational commands.

## Developer
**Developed by Riya Katiyar**

## Technologies

### Frontend
- **React 19** & **TypeScript**
- **Vite** (Build Tool)
- **Tailwind CSS** (Styling)
- **Lucide React** (Icons)
- **Web Speech API** (Speech Recognition & Synthesis)

### Backend
- **Python**
- **FastAPI** (API Server)
- **Uvicorn** (ASGI Server)

## Prerequisites
- Node.js (v18 or higher)
- Python (v3.8 or higher)

## Setup & Installation

### 1. Backend Setup
Navigate to the project directory and install Python dependencies:
```bash
pip install -r requirements.txt
pip install fastapi uvicorn
```
Start the backend server:
```bash
python server.py
```
*The backend will run on `http://127.0.0.1:8000`*

### 2. Frontend Setup
Open a new terminal, navigate to the project directory, and install Node dependencies:
```bash
npm install
```
Start the frontend development server:
```bash
npm run dev
```
*The frontend will open at `http://localhost:3000`*

## Features & Commands

### 🗣️ Conversational
- **"Hello" / "Hi"**: Greetings.
- **"Who developed you?"**: "I was developed by Riya Katiyar."
- **"What is your tech stack?"**: learned about the underlying technologies.
- **"Why are you slow?"**: Polite response regarding performance.
- **"Bye"**: Goodbye message.

### 📅 Everyday Utilities
- **"What is the time?"**: Tells current local time.
- **"What is the date?"**: Tells today's date.
- **"Flip a coin"**: Heads or Tails.
- **"Roll a die"**: Random number between 1-6.

### 🧠 Knowledge & Fun
- **"Tell me a joke"**: Hears a random joke.
- **"Tell me a fun fact"**: Learn interesting facts about technology and nature.
- **"Wikipedia [search term]"**: Searches Wikipedia and reads a summary (e.g., "Wikipedia Artificial Intelligence").

### 🌐 Web Automation
- **"Open Google"**
- **"Open YouTube"**
- **"Open LinkedIn"**
- **"Open GitHub"**
- **"Open Facebook"**
- **"Open Instagram"**

### ✅ Task Management (Local)
- **"Add task [task name]"**: Adds a new task.
- **"Read tasks"**: Reads out your current tasks.
- **"Remove task [task name]"**: Deletes a specific task.

## Troubleshooting
- **Microphone Access**: Ensure you allow microphone permissions in the browser.
- **Backend Error**: If the assistant says "Backend failed", ensure `server.py` is running.
