import json
from app import create_app

def run_tests():
    app = create_app()
    client = app.test_client()
    
    print("=== Testing JobSphere Flask Backend APIs ===")
    
    # 1. Health check
    res = client.get('/api/health')
    assert res.status_code == 200, f"Health check failed: {res.data}"
    print("✓ Health check endpoint OK")
    
    # 2. Public jobs list
    res = client.get('/api/jobs')
    assert res.status_code == 200, f"Jobs list failed: {res.data}"
    data = json.loads(res.data)
    assert data['success'] is True
    print(f"✓ Public jobs list OK (Found {data['pagination']['total']} jobs)")
    
    # 3. Platform stats
    res = client.get('/api/jobs/platform-stats')
    assert res.status_code == 200
    stats = json.loads(res.data)['stats']
    print(f"✓ Platform stats OK: {stats}")
    
    # 4. Auth - Job Seeker login
    res = client.post('/api/auth/login', json={'email': 'shruti.rajput@example.com', 'password': 'JobSeeker#Talent2026!'})
    assert res.status_code == 200, f"Seeker login failed: {res.data}"
    seeker_data = json.loads(res.data)
    seeker_token = seeker_data['token']
    print(f"✓ Job Seeker login OK ({seeker_data['user']['first_name']} {seeker_data['user']['last_name']})")
    
    # 5. Seeker Dashboard stats
    res = client.get('/api/seeker/dashboard-stats', headers={'Authorization': f'Bearer {seeker_token}'})
    assert res.status_code == 200, f"Seeker stats failed: {res.data}"
    print(f"✓ Seeker dashboard stats OK: {json.loads(res.data)['stats']}")
    
    # 6. Auth - Employer login
    res = client.post('/api/auth/login', json={'email': 'employer@techcorp.com', 'password': 'TechCorp#Hiring2026!'})
    assert res.status_code == 200, f"Employer login failed: {res.data}"
    emp_data = json.loads(res.data)
    emp_token = emp_data['token']
    print(f"✓ Employer login OK ({emp_data['user']['first_name']} {emp_data['user']['last_name']})")
    
    # 7. Employer Dashboard stats
    res = client.get('/api/employer/dashboard-stats', headers={'Authorization': f'Bearer {emp_token}'})
    assert res.status_code == 200, f"Employer stats failed: {res.data}"
    print(f"✓ Employer dashboard stats OK: {json.loads(res.data)['stats']}")
    
    # 8. Auth - Admin login
    res = client.post('/api/auth/login', json={'email': 'admin@jobsphere.com', 'password': 'JobSphere#Admin2026!'})
    assert res.status_code == 200, f"Admin login failed: {res.data}"
    admin_data = json.loads(res.data)
    admin_token = admin_data['token']
    print(f"✓ Admin login OK ({admin_data['user']['first_name']} {admin_data['user']['last_name']})")
    
    # 9. Admin Stats
    res = client.get('/api/admin/stats', headers={'Authorization': f'Bearer {admin_token}'})
    assert res.status_code == 200, f"Admin stats failed: {res.data}"
    print(f"✓ Admin dashboard stats OK: {json.loads(res.data)['stats']}")
    
    # 10. Seeker Apply Duplicate Prevention test
    res = client.post('/api/seeker/apply', json={'job_id': 1, 'cover_letter': 'Test'}, headers={'Authorization': f'Bearer {seeker_token}'})
    assert res.status_code == 409, f"Expected 409 for duplicate application, got {res.status_code}"
    print("✓ Seeker duplicate application prevention OK (Returned 409 Conflict as expected)")
    
    print("\nALL BACKEND API TESTS PASSED SUCCESSFULLY! 🎉")

if __name__ == '__main__':
    run_tests()
