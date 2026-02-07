"""Test task creation to see full error"""
import requests
import json

# Login first
login_response = requests.post(
    'http://localhost:8001/auth/login',
    json={'email': 'testneon@example.com', 'password': 'password123'}
)
print("Login response:", login_response.status_code)
token_data = login_response.json()
token = token_data['access_token']
user_id = token_data['user_id']
print(f"Token: {token[:50]}...")
print(f"User ID: {user_id}")

# Try to create a task
headers = {
    'Authorization': f'Bearer {token}',
    'Content-Type': 'application/json'
}
task_data = {
    'title': 'Test Task',
    'description': 'Testing task creation',
    'completed': False,
    'user_id': user_id
}

print(f"\nCreating task for user {user_id}...")
print(f"URL: http://localhost:8001/api/users/{user_id}/tasks")
print(f"Data: {json.dumps(task_data, indent=2)}")

response = requests.post(
    f'http://localhost:8001/api/users/{user_id}/tasks',
    headers=headers,
    json=task_data
)

print(f"\nResponse status: {response.status_code}")
print(f"Response headers: {dict(response.headers)}")
print(f"Response body: {response.text}")

if response.status_code != 201:
    print("\n❌ TASK CREATION FAILED")
    try:
        error_detail = response.json()
        print(f"Error detail: {json.dumps(error_detail, indent=2)}")
    except:
        print(f"Raw error: {response.text}")
else:
    print("\n✅ TASK CREATED SUCCESSFULLY")
    print(json.dumps(response.json(), indent=2))
