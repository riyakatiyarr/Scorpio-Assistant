import { useState, useRef, useCallback, useEffect } from 'react';

interface Task {
  id: string;
  text: string;
  time?: string;
  completed: boolean;
}

interface UseScorpioProps {
  onTranscript: (text: string, source: 'user' | 'model') => void;
  onTasksUpdate?: (tasks: Task[]) => void;
}

const STORAGE_KEY = 'gemini_assistant_tasks';

export const useScorpio = ({ onTranscript, onTasksUpdate }: UseScorpioProps) => {
  const [isConnected, setIsConnected] = useState(false);
  const [isTalking, setIsTalking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const synthRef = useRef<SpeechSynthesis>(window.speechSynthesis);

  // --- Task Management ---
  const getStoredTasks = (): Task[] => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    } catch { return []; }
  };

  const saveTasks = (tasks: Task[]) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    if (onTasksUpdate) onTasksUpdate(tasks);
  };

  // --- Speech Output ---
  const speak = useCallback((text: string) => {
    if (synthRef.current.speaking) {
      synthRef.current.cancel();
    }

    const utterance = new SpeechSynthesisUtterance(text);

    // Attempt to select a female voice
    const voices = synthRef.current.getVoices();
    const femaleVoice = voices.find(v => v.name.includes('Female') || v.name.includes('Zira') || v.name.includes('Google US English'));
    if (femaleVoice) utterance.voice = femaleVoice;

    utterance.onstart = () => setIsTalking(true);
    utterance.onend = () => setIsTalking(false);
    utterance.onerror = () => setIsTalking(false);

    synthRef.current.speak(utterance);
    onTranscript(text, 'model');
  }, [onTranscript]);

  // --- Command Logic ---
  const processCommand = useCallback(async (command: string) => {
    try {
      // Send command to Python Backend
      const response = await fetch('http://localhost:8000/process-command', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ command }),
      });

      if (!response.ok) {
        throw new Error('Backend failed');
      }

      const data = await response.json();

      // Handle "Local" Fallback (Tasks)
      if (data.action === 'handle_locally') {
        // --- Original Local Task Logic ---
        const lowerCmd = command.toLowerCase();

        if (lowerCmd.includes('add task') || lowerCmd.includes('remind me to')) {
          const taskText = lowerCmd.replace('add task', '').replace('remind me to', '').trim();
          if (taskText) {
            const tasks = getStoredTasks();
            const newTask: Task = {
              id: Date.now().toString(),
              text: taskText,
              completed: false
            };
            tasks.push(newTask);
            saveTasks(tasks);
            speak(`Added task: ${taskText}`);
          } else {
            speak("What task would you like me to add?");
          }
        }
        else if (lowerCmd.includes('read tasks') || lowerCmd.includes('my tasks')) {
          const tasks = getStoredTasks();
          if (tasks.length > 0) {
            const taskList = tasks.map(t => t.text).join(', ');
            speak(`You have ${tasks.length} tasks: ${taskList}`);
          } else {
            speak("You have no tasks on your list.");
          }
        }
        else if (lowerCmd.includes('complete task') || lowerCmd.includes('delete task') || lowerCmd.includes('remove task')) {
          const taskIdentifier = lowerCmd.replace('complete task', '').replace('delete task', '').replace('remove task', '').trim();
          const tasks = getStoredTasks();
          const initialLength = tasks.length;
          const filtered = tasks.filter(t => !t.text.toLowerCase().includes(taskIdentifier));

          if (filtered.length < initialLength) {
            saveTasks(filtered);
            speak(`Removed task matching ${taskIdentifier}`);
          } else {
            speak(`I couldn't find a task matching ${taskIdentifier}`);
          }
        }
        return;
      }

      // Handle Backend Response
      if (data.response) {
        speak(data.response);
      }

      // Handle Backend Actions
      if (data.action === 'open_url' && data.data) {
        window.open(data.data, '_blank');
      }

    } catch (e) {
      console.error("Backend error:", e);
      speak("Sorry, I am having trouble connecting to my brain.");
    }
  }, [speak]);

  // --- Connection Management ---
  const connect = useCallback(() => {
    setError(null);
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setError("Browser does not support Speech Recognition.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true; // Keep listening
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setIsConnected(true);
    };

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      const lastResultIndex = event.results.length - 1;
      const transcript = event.results[lastResultIndex][0].transcript.trim();

      if (event.results[lastResultIndex].isFinal) {
        onTranscript(transcript, 'user');
        processCommand(transcript);
      }
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      console.error("Speech recognition error", event.error);
      if (event.error === 'not-allowed') {
        setError("Microphone access denied.");
        setIsConnected(false);
      }
    };

    recognition.onend = () => {
      if (isConnected) {
        setIsConnected(false);
      }
    };

    try {
      recognition.start();
      recognitionRef.current = recognition;
    } catch (e) {
      setError("Failed to start recognition.");
    }
  }, [isConnected, onTranscript, processCommand]);

  const disconnect = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
    if (synthRef.current) {
      synthRef.current.cancel();
    }
    setIsConnected(false);
    setIsTalking(false);
  }, []);

  useEffect(() => {
    return () => {
      disconnect();
    };
  }, [disconnect]);

  return { connect, disconnect, isConnected, isTalking, error };
};