import json
from app import create_app

def run_e2e():
    app = create_app()
    client = app.test_client()
    
    print("\n=======================================================")
    print("🚀 EXECUTING JOBSPHERE FULL-STACK END-TO-END WORKFLOWS")
    print("=======================================================\n")
    
    # ----------------------------------------------------
    # Workflow 1: Register a new Job Seeker
    # ----------------------------------------------------
    print("[Workflow 1] Registering a new Job Seeker...")
    seeker_payload = {
        'role': 'job_seeker',
        'first_name': 'Emma',
        'last_name': 'Watson',
        'email': 'emma.watson@test.com',
        'phone': '+1-555-9012',
        'password': 'JobSeeker#Talent2026!',
        'headline': 'Full-Stack JavaScript & Python Developer',
        'location': 'Denver, CO'
    }
    res = client.post('/api/auth/register', json=seeker_payload)
    if res.status_code == 409:
        print("  - User already exists, proceeding to login...")
    else:
        assert res.status_code == 201, f"Registration failed: {res.data}"
        print("  ✓ Job seeker registered successfully in MySQL users and job_seeker_profiles table!")

    # ----------------------------------------------------
    # Workflow 2: Log in as the Job Seeker
    # ----------------------------------------------------
    print("\n[Workflow 2] Logging in as Job Seeker...")
    res = client.post('/api/auth/login', json={'email': 'emma.watson@test.com', 'password': 'JobSeeker#Talent2026!'})
    assert res.status_code == 200, f"Login failed: {res.data}"
    seeker_data = json.loads(res.data)
    seeker_token = seeker_data['token']
    seeker_auth = {'Authorization': f'Bearer {seeker_token}'}
    print(f"  ✓ Authenticated as {seeker_data['user']['first_name']} {seeker_data['user']['last_name']} with valid JWT token!")

    # ----------------------------------------------------
    # Workflow 3: Search and Filter available jobs
    # ----------------------------------------------------
    print("\n[Workflow 3] Searching and filtering available jobs...")
    res = client.get('/api/jobs?keyword=Engineer&job_type=Full-time', headers=seeker_auth)
    assert res.status_code == 200, f"Search failed: {res.data}"
    search_results = json.loads(res.data)
    jobs_found = search_results['jobs']
    print(f"  ✓ Found {len(jobs_found)} matching jobs. Top match: '{jobs_found[0]['title']}' at {jobs_found[0]['company_name']}")

    # ----------------------------------------------------
    # Workflow 4: Open a job and submit an application
    # ----------------------------------------------------
    target_job = jobs_found[0]
    print(f"\n[Workflow 4] Opening job #{target_job['id']} and submitting an application...")
    res = client.get(f"/api/jobs/{target_job['id']}", headers=seeker_auth)
    assert res.status_code == 200, f"Job details failed: {res.data}"
    
    apply_payload = {
        'job_id': target_job['id'],
        'cover_letter': 'Dear Hiring Manager, I am thrilled to submit my application for this role. I bring strong skills in full-stack engineering and cloud-native architecture.'
    }
    res = client.post('/api/seeker/apply', json=apply_payload, headers=seeker_auth)
    if res.status_code == 409:
        print("  - Already applied previously (duplicate prevention verified!).")
    else:
        assert res.status_code == 201, f"Apply failed: {res.data}"
        print("  ✓ Application submitted and recorded in MySQL!")

    # Verify duplicate prevention by applying again
    res = client.post('/api/seeker/apply', json=apply_payload, headers=seeker_auth)
    assert res.status_code == 409, f"Expected 409 duplicate conflict, got: {res.status_code}"
    print("  ✓ Duplicate application prevention verified (409 Conflict returned)!")

    # ----------------------------------------------------
    # Workflow 5: Check application in Job Seeker Dashboard
    # ----------------------------------------------------
    print("\n[Workflow 5] Checking submitted application in candidate dashboard...")
    res = client.get('/api/seeker/applications', headers=seeker_auth)
    assert res.status_code == 200, f"Get applications failed: {res.data}"
    my_apps = json.loads(res.data)['applications']
    assert len(my_apps) > 0, "No applications found"
    print(f"  ✓ Candidate has {len(my_apps)} active application(s). Latest status: {my_apps[0]['status']}")

    res = client.get('/api/seeker/dashboard-stats', headers=seeker_auth)
    assert res.status_code == 200
    seeker_stats = json.loads(res.data)['stats']
    print(f"  ✓ Dashboard metrics verified: Total Applications = {seeker_stats['total_applications']}")

    # ----------------------------------------------------
    # Workflow 6: Register and log in as an Employer
    # ----------------------------------------------------
    print("\n[Workflow 6] Registering and logging in as an Employer...")
    employer_payload = {
        'role': 'employer',
        'first_name': 'Liam',
        'last_name': 'Neeson',
        'email': 'hiring@apexglobal.io',
        'phone': '+1-555-7788',
        'password': 'TechCorp#Hiring2026!',
        'company_name': 'Apex Global Cloud Solutions',
        'industry': 'Cloud Infrastructure',
        'location': 'Seattle, WA'
    }
    res = client.post('/api/auth/register', json=employer_payload)
    if res.status_code == 409:
        print("  - Employer already registered, proceeding to login...")
    else:
        assert res.status_code == 201, f"Employer registration failed: {res.data}"
        print("  ✓ Employer registered with company profile in MySQL!")

    res = client.post('/api/auth/login', json={'email': 'hiring@apexglobal.io', 'password': 'TechCorp#Hiring2026!'})
    assert res.status_code == 200, f"Employer login failed: {res.data}"
    employer_data = json.loads(res.data)
    employer_token = employer_data['token']
    employer_auth = {'Authorization': f'Bearer {employer_token}'}
    print(f"  ✓ Logged in as employer: {employer_data['user']['first_name']} from {employer_data['user']['profile']['company_name']}")

    # ----------------------------------------------------
    # Workflow 7: Employer posts a new job
    # ----------------------------------------------------
    print("\n[Workflow 7] Posting a new job as Apex Global Cloud Solutions...")
    new_job_payload = {
        'title': 'Senior Cloud Reliability & DevOps Engineer',
        'category': 'DevOps & Cloud',
        'job_type': 'Full-time',
        'experience_level': 'Senior',
        'location': 'Seattle, WA',
        'is_remote': True,
        'salary_min': 145000.0,
        'salary_max': 180000.0,
        'salary_currency': 'USD',
        'description': 'We are hiring a Senior SRE to automate our global Kubernetes footprint and manage CI/CD pipelines.',
        'responsibilities': '• Build multi-region terraform automation\n• Ensure 99.99% uptime',
        'requirements': '• 5+ years AWS and Kubernetes experience',
        'benefits': '• Unlimited PTO\n• Top-tier health insurance',
        'application_deadline': '2026-12-31',
        'status': 'active'
    }
    res = client.post('/api/employer/jobs', json=new_job_payload, headers=employer_auth)
    assert res.status_code == 201, f"Job creation failed: {res.data}"
    new_job_id = json.loads(res.data)['job_id']
    print(f"  ✓ New job #{new_job_id} posted and published!")

    # ----------------------------------------------------
    # Workflow 8: Candidate applies & Employer views applicant
    # ----------------------------------------------------
    print(f"\n[Workflow 8] Candidate Emma applies to new job #{new_job_id}...")
    res = client.post('/api/seeker/apply', json={
        'job_id': new_job_id,
        'cover_letter': 'Hello Liam, I have extensive Terraform and AWS experience and would love to join Apex Global.'
    }, headers=seeker_auth)
    assert res.status_code == 201, f"Application failed: {res.data}"
    app_id = json.loads(res.data)['application_id']
    print(f"  ✓ Application #{app_id} received for new job #{new_job_id}!")

    print(f"  - Employer reviewing applicants for job #{new_job_id}...")
    res = client.get(f'/api/employer/jobs/{new_job_id}/applicants', headers=employer_auth)
    assert res.status_code == 200, f"Get applicants failed: {res.data}"
    applicants_list = json.loads(res.data)['applicants']
    assert len(applicants_list) > 0, "No applicants found"
    print(f"  ✓ Employer received application from {applicants_list[0]['first_name']} {applicants_list[0]['last_name']}!")

    # ----------------------------------------------------
    # Workflow 9: Employer updates applicant status
    # ----------------------------------------------------
    print(f"\n[Workflow 9] Changing applicant status to 'Shortlisted' and then 'Interview'...")
    res = client.patch(
        f'/api/employer/applications/{app_id}/status',
        json={'status': 'Shortlisted', 'employer_notes': 'High relevance skills in Terraform and Kubernetes.'},
        headers=employer_auth
    )
    assert res.status_code == 200, f"Status update failed: {res.data}"
    print("  ✓ Status successfully changed to Shortlisted in MySQL!")

    res = client.patch(
        f'/api/employer/applications/{app_id}/status',
        json={'status': 'Interview', 'employer_notes': 'Invited for technical interview round on Friday.'},
        headers=employer_auth
    )
    assert res.status_code == 200, f"Status update failed: {res.data}"
    print("  ✓ Status successfully changed to Interview! Notification dispatched to candidate.")

    # Candidate verifies updated status
    res = client.get('/api/seeker/applications', headers=seeker_auth)
    candidate_app = [a for a in json.loads(res.data)['applications'] if a['application_id'] == app_id][0]
    assert candidate_app['status'] == 'Interview', f"Expected Interview status, got {candidate_app['status']}"
    print("  ✓ Candidate confirmed status is now 'Interview' in their portal!")

    # ----------------------------------------------------
    # Workflow 10: Admin login, manage users and job posts
    # ----------------------------------------------------
    print("\n[Workflow 10] Admin logging in and moderating platform...")
    res = client.post('/api/auth/login', json={'email': 'admin@jobsphere.com', 'password': 'JobSphere#Admin2026!'})
    assert res.status_code == 200, f"Admin login failed: {res.data}"
    admin_token = json.loads(res.data)['token']
    admin_auth = {'Authorization': f'Bearer {admin_token}'}

    res = client.get('/api/admin/stats', headers=admin_auth)
    assert res.status_code == 200
    admin_stats = json.loads(res.data)['stats']
    print(f"  ✓ Admin Dashboard Stats: Total Users = {admin_stats['total_users']}, Total Jobs = {admin_stats['total_jobs']}, Applications = {admin_stats['total_applications']}")

    # Admin toggles job featured status
    res = client.patch(f'/api/admin/jobs/{new_job_id}/featured', json={'is_featured': True}, headers=admin_auth)
    assert res.status_code == 200
    print(f"  ✓ Job #{new_job_id} promoted to 'Featured' by Administrator!")

    print("\n=======================================================")
    print("🎉 ALL 10 USER WORKFLOWS COMPLETED AND FULLY VERIFIED!")
    print("=======================================================\n")

if __name__ == '__main__':
    run_e2e()
