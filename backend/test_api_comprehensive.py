"""Comprehensive API diagnostic test"""
import requests
import json
import sys

BASE_URL = 'http://localhost:8001'

print("=" * 60)
print("COMPREHENSIVE API DIAGNOSTIC TEST")
print("=" * 60)

# Test 1: Root endpoint
print("\n1. Testing root endpoint...")
try:
    response = requests.get(f'{BASE_URL}/')
    print(f"   Status: {response.status_code}")
    print(f"   Response: {response.json()}")
except Exception as e:
    print(f"   ERROR: {e}")

# Test 2: Login
print("\n2. Testing login...")
try:
    response = requests.post(
        f'{BASE_URL}/auth/login',
        json={'email': 'testneon@example.com', 'password': 'password123'}
    )
    print(f"   Status: {response.status_code}")
    if response.status_code == 200:
        data = response.json()
        token = data['access_token']
        user_id = data['user_id']
        print(f"   Token: {token[:50]}...")
        print(f"   User ID: {user_id}")
    else:
        print(f"   ERROR: {response.text}")
        sys.exit(1)
except Exception as e:
    print(f"   ERROR: {e}")
    sys.exit(1)

# Test 3: GET tasks (should work now that we have a task)
print("\n3. Testing GET /api/users/{user_id}/tasks...")
try:
    headers = {'Authorization': f'Bearer {token}'}
    response = requests.get(f'{BASE_URL}/api/users/{user_id}/tasks', headers=headers)
    print(f"   Status: {response.status_code}")
    print(f"   Headers: {dict(response.headers)}")
    if response.status_code == 200:
        data = response.json()
        print(f"   Response: {json.dumps(data, indent=2)}")
    else:
        print(f"   ERROR Response: {response.text}")
        print(f"   ERROR: GET tasks failed")
except Exception as e:
    print(f"   EXCEPTION: {e}")
    import traceback
    traceback.print_exc()

# Test 4: POST task
print("\n4. Testing POST /api/users/{user_id}/tasks...")
try:
    headers = {
        'Authorization': f'Bearer {token}',
        'Content-Type': 'application/json'
    }
    task_data = {
        'title': 'API Test Task',
        'description': 'Testing via API',
        'completed': False,
        'user_id': user_id
    }
    response = requests.post(
        f'{BASE_URL}/api/users/{user_id}/tasks',
        headers=headers,
        json=task_data
    )
    print(f"   Status: {response.status_code}")
    print(f"   Headers: {dict(response.headers)}")
    if response.status_code == 201:
        data = response.json()
        print(f"   SUCCESS! Task created: {json.dumps(data, indent=2)}")
    else:
        print(f"   ERROR Response: {response.text}")
        print(f"   ERROR: POST task failed")
except Exception as e:
    print(f"   EXCEPTION: {e}")
    import traceback
    traceback.print_exc()

print("\n" + "=" * 60)
print("DIAGNOSTIC COMPLETE")
print("=" * 60)
