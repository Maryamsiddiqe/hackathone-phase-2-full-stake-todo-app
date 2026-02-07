import requests
import subprocess
import time
import sys

def test_backend():
    """Test if backend is running"""
    try:
        response = requests.get("http://localhost:8000")
        if response.status_code == 200:
            data = response.json()
            print(f"[SUCCESS] Backend is running: {data}")
            return True
        else:
            print(f"[ERROR] Backend returned status code: {response.status_code}")
            return False
    except Exception as e:
        print(f"[ERROR] Backend test failed: {e}")
        return False

def test_frontend_accessible():
    """Check if frontend process is running"""
    try:
        # Check if the process is running by checking for the port
        import socket
        sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        result = sock.connect_ex(('localhost', 3005))
        sock.close()

        if result == 0:
            print("[SUCCESS] Frontend server is listening on port 3005")
            return True
        else:
            print("[ERROR] Frontend server is not accessible on port 3005")
            return False
    except Exception as e:
        print(f"[ERROR] Frontend accessibility test failed: {e}")
        return False

def main():
    print("Testing Full-Stack Application Setup...")
    print("="*50)

    backend_ok = test_backend()
    frontend_ok = test_frontend_accessible()

    print("="*50)
    if backend_ok and frontend_ok:
        print("[FINAL] SUCCESS: Both backend and frontend are running correctly!")
        print("   - Backend: http://localhost:8000")
        print("   - Frontend: http://localhost:3005")
        print("\n   The Todo application is ready to use.")
        return True
    else:
        print("[FINAL] FAILURE: Some services are not running properly.")
        return False

if __name__ == "__main__":
    main()