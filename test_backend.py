import requests
import json

def test_command(command):
    url = "http://localhost:8000/process-command"
    headers = {'Content-Type': 'application/json'}
    payload = {'command': command}
    
    try:
        response = requests.post(url, headers=headers, json=payload)
        print(f"Command: '{command}'")
        print(f"Status: {response.status_code}")
        print(f"Response: {response.json()}")
        print("-" * 20)
    except Exception as e:
        print(f"Error testing '{command}': {e}")

if __name__ == "__main__":
    test_command("wikipedia python")
    test_command("what is the time")
    test_command("open google")
