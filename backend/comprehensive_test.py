"""
Comprehensive Todo Application Test Suite
Tests backend API, database connectivity, and data persistence
"""
import requests
import json
import sys
from datetime import datetime

BASE_URL = 'http://localhost:8001'
FRONTEND_URL = 'http://localhost:3000'

class Colors:
    GREEN = '\033[92m'
    RED = '\033[91m'
    YELLOW = '\033[93m'
    BLUE = '\033[94m'
    END = '\033[0m'

def print_header(text):
    print(f"\n{Colors.BLUE}{'='*60}{Colors.END}")
    print(f"{Colors.BLUE}{text.center(60)}{Colors.END}")
    print(f"{Colors.BLUE}{'='*60}{Colors.END}\n")

def print_success(text):
    print(f"{Colors.GREEN}[PASS] {text}{Colors.END}")

def print_error(text):
    print(f"{Colors.RED}[FAIL] {text}{Colors.END}")

def print_info(text):
    print(f"{Colors.YELLOW}[INFO] {text}{Colors.END}")

# Test counters
tests_passed = 0
tests_failed = 0
tests_total = 0

def run_test(test_name, test_func):
    global tests_passed, tests_failed, tests_total
    tests_total += 1
    try:
        test_func()
        print_success(f"Test {tests_total}: {test_name}")
        tests_passed += 1
        return True
    except AssertionError as e:
        print_error(f"Test {tests_total}: {test_name} - {str(e)}")
        tests_failed += 1
        return False
    except Exception as e:
        print_error(f"Test {tests_total}: {test_name} - Unexpected error: {str(e)}")
        tests_failed += 1
        return False

print_header("TODO APPLICATION COMPREHENSIVE TEST SUITE")
print(f"Backend URL: {BASE_URL}")
print(f"Frontend URL: {FRONTEND_URL}")
print(f"Test Time: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")

# Test 1: Backend Health Check
def test_backend_health():
    response = requests.get(f'{BASE_URL}/')
    assert response.status_code == 200, f"Expected 200, got {response.status_code}"
    data = response.json()
    assert 'message' in data, "Response missing 'message' field"

run_test("Backend Health Check", test_backend_health)

# Test 2: User Signup
print_header("AUTHENTICATION TESTS")
test_email = f"test_{datetime.now().timestamp()}@example.com"
test_password = "TestPassword123!"
test_name = "Test User"
user_id = None
access_token = None

def test_signup():
    global user_id, access_token
    response = requests.post(
        f'{BASE_URL}/auth/signup',
        json={'name': test_name, 'email': test_email, 'password': test_password}
    )
    assert response.status_code == 200, f"Signup failed with status {response.status_code}: {response.text}"
    data = response.json()
    assert 'access_token' in data, "Response missing access_token"
    assert 'user_id' in data, "Response missing user_id"
    access_token = data['access_token']
    user_id = data['user_id']

run_test("User Signup", test_signup)

# Test 3: User Login
def test_login():
    response = requests.post(
        f'{BASE_URL}/auth/login',
        json={'email': test_email, 'password': test_password}
    )
    assert response.status_code == 200, f"Login failed with status {response.status_code}"
    data = response.json()
    assert 'access_token' in data, "Login response missing access_token"

run_test("User Login", test_login)

# Test 4: Invalid Login
def test_invalid_login():
    response = requests.post(
        f'{BASE_URL}/auth/login',
        json={'email': test_email, 'password': 'wrongpassword'}
    )
    assert response.status_code == 401, f"Expected 401 for invalid login, got {response.status_code}"

run_test("Invalid Login Rejection", test_invalid_login)

# Task Management Tests
print_header("TASK MANAGEMENT TESTS")

if not access_token or not user_id:
    print_error("Skipping task tests - authentication failed")
    sys.exit(1)

headers = {'Authorization': f'Bearer {access_token}'}
task_id = None

# Test 5: Create Task
def test_create_task():
    global task_id
    response = requests.post(
        f'{BASE_URL}/api/users/{user_id}/tasks',
        headers=headers,
        json={
            'title': 'Test Task 1',
            'description': 'This is a test task',
            'completed': False,
            'user_id': user_id
        }
    )
    assert response.status_code == 201, f"Task creation failed with status {response.status_code}: {response.text}"
    data = response.json()
    assert 'id' in data, "Task response missing id"
    assert data['title'] == 'Test Task 1', "Task title mismatch"
    task_id = data['id']

run_test("Create Task", test_create_task)

# Test 6: Get All Tasks
def test_get_tasks():
    response = requests.get(
        f'{BASE_URL}/api/users/{user_id}/tasks',
        headers=headers
    )
    assert response.status_code == 200, f"Get tasks failed with status {response.status_code}"
    data = response.json()
    assert 'tasks' in data, "Response missing tasks array"
    assert 'total' in data, "Response missing total count"
    assert len(data['tasks']) > 0, "No tasks returned"

run_test("Get All Tasks", test_get_tasks)

# Test 7: Get Specific Task
def test_get_specific_task():
    response = requests.get(
        f'{BASE_URL}/api/users/{user_id}/tasks/{task_id}',
        headers=headers
    )
    assert response.status_code == 200, f"Get specific task failed with status {response.status_code}"
    data = response.json()
    assert data['id'] == task_id, "Task ID mismatch"

run_test("Get Specific Task", test_get_specific_task)

# Test 8: Update Task
def test_update_task():
    response = requests.put(
        f'{BASE_URL}/api/users/{user_id}/tasks/{task_id}',
        headers=headers,
        json={'title': 'Updated Test Task', 'completed': True}
    )
    assert response.status_code == 200, f"Update task failed with status {response.status_code}"
    data = response.json()
    assert data['title'] == 'Updated Test Task', "Task title not updated"
    assert data['completed'] == True, "Task completion status not updated"

run_test("Update Task", test_update_task)

# Test 9: Toggle Task Completion
def test_toggle_completion():
    response = requests.patch(
        f'{BASE_URL}/api/users/{user_id}/tasks/{task_id}/complete',
        headers=headers,
        json={'completed': False}
    )
    assert response.status_code == 200, f"Toggle completion failed with status {response.status_code}"
    data = response.json()
    assert data['completed'] == False, "Task completion not toggled"

run_test("Toggle Task Completion", test_toggle_completion)

# Test 10: Create Multiple Tasks
def test_create_multiple_tasks():
    for i in range(3):
        response = requests.post(
            f'{BASE_URL}/api/users/{user_id}/tasks',
            headers=headers,
            json={
                'title': f'Bulk Task {i+1}',
                'description': f'Bulk test task number {i+1}',
                'completed': False,
                'user_id': user_id
            }
        )
        assert response.status_code == 201, f"Bulk task {i+1} creation failed"

run_test("Create Multiple Tasks", test_create_multiple_tasks)

# Test 11: Filter Completed Tasks
def test_filter_completed():
    response = requests.get(
        f'{BASE_URL}/api/users/{user_id}/tasks?completed=false',
        headers=headers
    )
    assert response.status_code == 200, f"Filter failed with status {response.status_code}"
    data = response.json()
    for task in data['tasks']:
        assert task['completed'] == False, "Filtered task has wrong completion status"

run_test("Filter Completed Tasks", test_filter_completed)

# Test 12: Pagination
def test_pagination():
    response = requests.get(
        f'{BASE_URL}/api/users/{user_id}/tasks?limit=2&offset=0',
        headers=headers
    )
    assert response.status_code == 200, f"Pagination failed with status {response.status_code}"
    data = response.json()
    assert len(data['tasks']) <= 2, "Pagination limit not respected"
    assert data['limit'] == 2, "Limit value incorrect"

run_test("Pagination", test_pagination)

# Test 13: Delete Task
def test_delete_task():
    response = requests.delete(
        f'{BASE_URL}/api/users/{user_id}/tasks/{task_id}',
        headers=headers
    )
    assert response.status_code == 204, f"Delete failed with status {response.status_code}"

    # Verify task is deleted
    get_response = requests.get(
        f'{BASE_URL}/api/users/{user_id}/tasks/{task_id}',
        headers=headers
    )
    assert get_response.status_code == 404, "Deleted task still accessible"

run_test("Delete Task", test_delete_task)

# Test 14: Unauthorized Access
print_header("SECURITY TESTS")

def test_unauthorized_access():
    response = requests.get(
        f'{BASE_URL}/api/users/{user_id}/tasks'
    )
    assert response.status_code == 401, f"Expected 401 for unauthorized access, got {response.status_code}"

run_test("Unauthorized Access Blocked", test_unauthorized_access)

# Test 15: Invalid Token
def test_invalid_token():
    response = requests.get(
        f'{BASE_URL}/api/users/{user_id}/tasks',
        headers={'Authorization': 'Bearer invalid_token_here'}
    )
    assert response.status_code == 401, f"Expected 401 for invalid token, got {response.status_code}"

run_test("Invalid Token Rejected", test_invalid_token)

# Database Verification
print_header("DATABASE VERIFICATION")

def test_database_persistence():
    from app.database.session import engine
    from sqlalchemy import text

    with engine.connect() as conn:
        # Check users table
        result = conn.execute(text('SELECT COUNT(*) FROM users'))
        user_count = result.scalar()
        assert user_count > 0, "No users in database"

        # Check tasks table
        result = conn.execute(text('SELECT COUNT(*) FROM tasks'))
        task_count = result.scalar()
        assert task_count > 0, "No tasks in database"

        print_info(f"Database contains {user_count} users and {task_count} tasks")

run_test("Database Persistence", test_database_persistence)

# Frontend Check
print_header("FRONTEND CHECK")

def test_frontend_accessible():
    try:
        response = requests.get(FRONTEND_URL, timeout=2)
        assert response.status_code == 200, f"Frontend returned status {response.status_code}"
        print_info("Frontend is accessible at http://localhost:3000")
    except requests.exceptions.ConnectionError:
        raise AssertionError("Frontend not running - please start with 'npm run dev'")

run_test("Frontend Accessibility", test_frontend_accessible)

# Final Summary
print_header("TEST SUMMARY")
print(f"Total Tests: {tests_total}")
print_success(f"Passed: {tests_passed}")
if tests_failed > 0:
    print_error(f"Failed: {tests_failed}")
else:
    print_success(f"Failed: {tests_failed}")

success_rate = (tests_passed / tests_total * 100) if tests_total > 0 else 0
print(f"\nSuccess Rate: {success_rate:.1f}%")

if tests_failed == 0:
    print_header("ALL TESTS PASSED!")
    print_success("Your Todo application is fully functional!")
    print_info("Backend: Connected to Neon PostgreSQL")
    print_info("Authentication: Working")
    print_info("Task Management: All CRUD operations working")
    print_info("Security: Authorization checks working")
    sys.exit(0)
else:
    print_header("SOME TESTS FAILED")
    print_error(f"{tests_failed} test(s) need attention")
    sys.exit(1)
