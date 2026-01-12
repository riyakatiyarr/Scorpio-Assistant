import speech_recognition as sr
import pyttsx3
import wikipedia
import webbrowser
import datetime
import os

# Initialize the text-to-speech engine
# 'sapi5' is standard for Windows. On Mac/Linux, this might default to espeak or nsss.
try:
    engine = pyttsx3.init('sapi5')
except:
    engine = pyttsx3.init()

# Setup Voice
voices = engine.getProperty('voices')
# Try to set to a female voice (typically index 1 on Windows)
try:
    engine.setProperty('voice', voices[1].id)
except:
    pass # Keep default if index 1 fails

def speak(audio):
    """
    Converts text string to audible speech.
    """
    engine.say(audio)
    engine.runAndWait()

def wish_user():
    """
    Greets the user based on the current time of day.
    """
    hour = int(datetime.datetime.now().hour)
    if hour >= 0 and hour < 12:
        speak("Good Morning!")
    elif hour >= 12 and hour < 18:
        speak("Good Afternoon!")
    else:
        speak("Good Evening!")

    speak("I am Scorpio. Please tell me how I can help you.")

def take_command():
    """
    Listens to microphone input and returns the recognized text string.
    """
    r = sr.Recognizer()
    with sr.Microphone() as source:
        print("Listening...")
        r.pause_threshold = 1
        try:
            # Listen for input with a timeout
            audio = r.listen(source, timeout=5, phrase_time_limit=5)
            print("Recognizing...")
            query = r.recognize_google(audio, language='en-in')
            print(f"User said: {query}\n")
        except Exception as e:
            # If recognition fails or times out
            print("Say that again please...")
            return "None"
    return query

if __name__ == "__main__":
    wish_user()
    while True:
        # Convert query to lowercase for easier matching
        query = take_command().lower()

        # --- Logic for tasks ---

        if 'wikipedia' in query:
            speak('Searching Wikipedia...')
            query = query.replace("wikipedia", "")
            try:
                results = wikipedia.summary(query, sentences=2)
                speak("According to Wikipedia")
                print(results)
                speak(results)
            except Exception as e:
                print(e)
                speak("Sorry, I could not find any results for that.")

        elif 'open youtube' in query:
            speak("Opening YouTube")
            webbrowser.open("https://www.youtube.com")

        elif 'open google' in query:
            speak("Opening Google")
            webbrowser.open("https://www.google.com")

        elif 'the time' in query:
            strTime = datetime.datetime.now().strftime("%H:%M:%S")
            speak(f"The time is {strTime}")

        elif 'who developed you' in query:
            speak("I was developed by Riya Katiyar.")

        elif 'quit' in query or 'exit' in query or 'bye' in query:
            speak("Goodbye!")
            break
