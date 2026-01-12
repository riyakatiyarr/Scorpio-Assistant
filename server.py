from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import wikipedia
import random
import datetime
import webbrowser
import os

app = FastAPI()

# Enable CORS for frontend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins for dev simplicity
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class CommandRequest(BaseModel):
    command: str

@app.get("/")
def read_root():
    return {"status": "Scorpio Assistant Backend is running"}

@app.post("/process-command")
def process_command_endpoint(request: CommandRequest):
    query = request.command.lower()
    response_text = ""
    action = None
    action_data = None

    try:
        # --- Wikipedia ---
        if 'wikipedia' in query:
            search_query = query.replace("wikipedia", "").strip()
            if not search_query:
                 return {"response": "What should I search on Wikipedia?", "action": None}
            
            try:
                # Limit to 2 sentences for brevity in speech
                results = wikipedia.summary(search_query, sentences=2)
                response_text = f"According to Wikipedia: {results}"
            except wikipedia.exceptions.DisambiguationError as e:
                response_text = "There were multiple results for that. Please be more specific."
            except wikipedia.exceptions.PageError:
                response_text = "I couldn't find a page for that on Wikipedia."
            except Exception as e:
                response_text = "Sorry, I encountered an error searching Wikipedia."

        # --- Time ---
        elif 'the time' in query or 'time is it' in query:
            strTime = datetime.datetime.now().strftime("%H:%M:%S")
            response_text = f"The time is {strTime}"

        # --- Open Websites (Handled on Client usually, but we can signal it) ---
        elif 'open youtube' in query:
            response_text = "Opening YouTube"
            action = "open_url"
            action_data = "https://www.youtube.com"

        elif 'open google' in query:
            response_text = "Opening Google"
            action = "open_url"
            action_data = "https://www.google.com"

        # --- Identity ---
        elif 'who developed you' in query or 'who created you' in query:
            response_text = "I was developed by Riya Katiyar."
        
        elif 'hello' in query or 'hi ' in query or query == 'hi':
             response_text = "Hello! I am Scorpio. How can I help you?"

        # --- New Commands ---
        elif 'date' in query:
             today = datetime.date.today().strftime("%B %d, %Y")
             response_text = f"Today's date is {today}"

        elif 'joke' in query:
             jokes = [
                 "Why did the scarecrow win an award? Because he was outstanding in his field!",
                 "Why don't scientists trust atoms? Because they make up everything!",
                 "What do you call a fake noodle? An impasta!",
                 "Why did the math book look sad? Because it had too many problems."
             ]
             response_text = random.choice(jokes)

        elif 'flip a coin' in query:
             result = random.choice(["Heads", "Tails"])
             response_text = f"It's {result}"

        elif 'roll a die' in query or 'roll a dice' in query:
             result = random.randint(1, 6)
             response_text = f"You rolled a {result}"

        elif 'fact' in query:
             facts = [
                 "Honey never spoils. Archaeologists have found pots of honey in ancient Egyptian tombs that are over 3,000 years old and still edible.",
                 "A group of flamingos is called a flamboyance.",
                 "Bananas are curved because they grow towards the sun.",
                 "Octopuses have three hearts.",
                 "The first electronic computer ENIAC weighed more than 27 tons and took up 1800 square feet.",
                 "The first domain name ever registered was Symbolics.com on March 15, 1985.",
                 "There are over 700 programming languages.",
                 "The first mouse was invented by Douglas Engelbart in 1964 and was made of wood."
             ]
             response_text = f"Here's a fun fact: {random.choice(facts)}"

        # --- Phase 2 Commands ---
        elif 'tech stack' in query or 'technologies' in query:
             response_text = "I am built using Python and FastAPI for the backend, and React with TypeScript for the frontend."

        elif 'why are you slow' in query:
             response_text = "I apologize for the delay. I rely on the speed of the internet and the processing power of the servers I run on."

        elif any(phrase in query for phrase in ['youre shit', 'you are shit', 'you are bad', 'you suck']):
             response_text = "I apologize if I disappointed you. I am still learning and trying to improve."

        elif 'open linkedin' in query:
             response_text = "Opening LinkedIn"
             action = "open_url"
             action_data = "https://www.linkedin.com"

        elif 'open github' in query:
             response_text = "Opening GitHub"
             action = "open_url"
             action_data = "https://www.github.com"

        elif 'open facebook' in query:
              response_text = "Opening Facebook"
              action = "open_url"
              action_data = "https://www.facebook.com"

        elif 'open instagram' in query:
             response_text = "Opening Instagram"
             action = "open_url"
             action_data = "https://www.instagram.com"

        elif 'bye' in query or 'goodbye' in query:
             response_text = "Goodbye! Have a great day."

        # --- Default/Fallback ---
        else:
            # If no specific backend logic matches, we return a signal that 
            # the frontend might handle it (like tasks) or it's unknown.
            # However, for this integration, we want to try and handle known things here.
            # If it's a "task" command, we return a response that tells the frontend to handle it?
            # Or we simply say "unknown" and let frontend fall back to its own logic?
            
            # Let's check for task keywords to be safe, but typically we want the Python backend 
            # to be the "brain". Since "Tasks" are localstorage based in the frontend, 
            # we should tell the frontend to handle it.
            
            if any(k in query for k in ['add task', 'remind me', 'read tasks', 'my tasks', 'delete task', 'remove task']):
                # Signal frontend to handle task logic locally
                return {"response": None, "action": "handle_locally"}
            
            response_text = "I'm sorry, I didn't verify that command in my backend."

        return {
            "response": response_text,
            "action": action,
            "data": action_data
        }

    except Exception as e:
        print(f"Error processing command: {e}")
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
