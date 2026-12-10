import os
import uuid
from flask import Blueprint, request, jsonify, g
from werkzeug.utils import secure_filename
from config import Config
from middleware.auth import role_required
from models.db import query_one, query_all, execute_write

employer_bp = Blueprint('employer', __name__, url_prefix='/api/employer')

def allowed_logo(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in Config.ALLOWED_LOGO_EXTENSIONS

@employer_bp.route('/profile', methods=['GET'])
@role_required('employer')
def get_profile():
    """Retrieve employer company profile."""
    user = g.current_user
    profile = query_one("SELECT * FROM employer_profiles WHERE user_id = %s", (user['id'],))
    return jsonify({
        'success': True,
        'user': user,
        'profile': profile or {}
    })

@employer_bp.route('/profile', methods=['PUT'])
@role_required('employer')
def update_profile():
    """Update employer company details and user contact info."""
    user = g.current_user
    data = request.get_json() or {}
    
    first_name = data.get('first_name', user['first_name']).strip()
    last_name = data.get('last_name', user['last_name']).strip()
    phone = data.get('phone', user['phone'])
    
    company_name = data.get('company_name', '').strip()
    company_website = data.get('company_website', '').strip()
    company_description = data.get('company_description', '')
    industry = data.get('industry', '')
    company_size = data.get('company_size', '')
    location = data.get('location', '')
    founded_year = data.get('founded_year')
    if founded_year:
        try:
            founded_year = int(founded_year)
        except ValueError:
            founded_year = None
            
    if not company_name:
        return jsonify({'success': False, 'message': 'Company name is required'}), 400
        
    execute_write(
        "UPDATE users SET first_name = %s, last_name = %s, phone = %s WHERE id = %s",
        (first_name, last_name, phone, user['id'])
    )
    
    existing = query_one("SELECT id FROM employer_profiles WHERE user_id = %s", (user['id'],))
    if existing:
        execute_write(
            """UPDATE employer_profiles SET
                company_name = %s, company_website = %s, company_description = %s,
                industry = %s, company_size = %s, location = %s, founded_year = %s
               WHERE user_id = %s""",
            (company_name, company_website, company_description, industry, company_size, location, founded_year, user['id'])
        )
    else:
        execute_write(
            """INSERT INTO employer_profiles
               (user_id, company_name, company_website, company_description, industry, company_size, location, founded_year)
               VALUES (%s, %s, %s, %s, %s, %s, %s, %s)""",
            (user['id'], company_name, company_website, company_description, industry, company_size, location, founded_year)
        )
        
    updated_profile = query_one("SELECT * FROM employer_profiles WHERE user_id = %s", (user['id'],))
    updated_user = query_one("SELECT id, email, role, first_name, last_name, phone FROM users WHERE id = %s", (user['id'],))
    
    return jsonify({
        'success': True,
        'message': 'Company profile updated successfully',
        'user': updated_user,
        'profile': updated_profile
    })

@employer_bp.route('/logo', methods=['POST'])
@role_required('employer')
def upload_logo():
    """Upload company logo."""
    user = g.current_user
    if 'logo' not in request.files:
        return jsonify({'success': False, 'message': 'No logo file provided'}), 400
        
    file = request.files['logo']
    if file.filename == '':
        return jsonify({'success': False, 'message': 'No file selected'}), 400
        
    if not allowed_logo(file.filename):
        return jsonify({'success': False, 'message': 'Allowed image formats: PNG, JPG, JPEG, SVG, WEBP'}), 400
        
    os.makedirs(Config.LOGO_UPLOAD_FOLDER, exist_ok=True)
    extension = file.filename.rsplit('.', 1)[1].lower()
    unique_filename = f"logo_{user['id']}_{uuid.uuid4().hex[:8]}.{extension}"
    save_path = os.path.join(Config.LOGO_UPLOAD_FOLDER, unique_filename)
    file.save(save_path)
    
    logo_url = f"uploads/logos/{unique_filename}"
    execute_write("UPDATE employer_profiles SET company_logo = %s WHERE user_id = %s", (logo_url, user['id']))
    
    return jsonify({
        'success': True,
        'message': 'Logo uploaded successfully',
        'logo_url': logo_url
    })

# Job Listings CRUD for Employers
@employer_bp.route('/jobs', methods=['POST'])
@role_required('employer')
def create_job():
    """Post a new job listing."""
    user = g.current_user
    data = request.get_json() or {}
    
    title = data.get('title', '').strip()
    category = data.get('category', '').strip()
    job_type = data.get('job_type', 'Full-time')
    experience_level = data.get('experience_level', 'Mid')
    location = data.get('location', '').strip()
    is_remote = bool(data.get('is_remote', False))
    salary_min = data.get('salary_min') or None
    salary_max = data.get('salary_max') or None
    salary_currency = data.get('salary_currency', 'USD')
    description = data.get('description', '').strip()
    responsibilities = data.get('responsibilities', '')
    requirements = data.get('requirements', '')
    benefits = data.get('benefits', '')
    application_deadline = data.get('application_deadline') or None
    status = data.get('status', 'active')
    
    if not title or not category or not location or not description:
        return jsonify({'success': False, 'message': 'Title, category, location, and description are required'}), 400
        
    res = execute_write(
        """INSERT INTO jobs
           (employer_id, title, category, job_type, experience_level, location, is_remote,
            salary_min, salary_max, salary_currency, description, responsibilities, requirements,
            benefits, application_deadline, status, is_approved)
           VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, TRUE)""",
        (user['id'], title, category, job_type, experience_level, location, is_remote,
         salary_min, salary_max, salary_currency, description, responsibilities, requirements,
         benefits, application_deadline, status)
    )
    
    job_id = res['last_id']
    return jsonify({
        'success': True,
        'message': 'Job posted successfully!',
        'job_id': job_id
    }), 201

@employer_bp.route('/jobs', methods=['GET'])
@role_required('employer')
def get_employer_jobs():
    """List all jobs posted by the current employer."""
    user = g.current_user
    sql = """
        SELECT 
            j.*,
            (SELECT COUNT(*) FROM applications a WHERE a.job_id = j.id) as applicant_count,
            (SELECT COUNT(*) FROM applications a WHERE a.job_id = j.id AND a.status = 'Pending') as pending_count,
            (SELECT COUNT(*) FROM applications a WHERE a.job_id = j.id AND a.status = 'Shortlisted') as shortlisted_count
        FROM jobs j
        WHERE j.employer_id = %s
        ORDER BY j.created_at DESC
    """
    jobs = query_all(sql, (user['id'],))
    return jsonify({'success': True, 'jobs': jobs})

@employer_bp.route('/jobs/<int:job_id>', methods=['GET'])
@role_required('employer')
def get_single_employer_job(job_id):
    """Get single job listing owned by employer for editing."""
    user = g.current_user
    job = query_one("SELECT * FROM jobs WHERE id = %s AND employer_id = %s", (job_id, user['id']))
    if not job:
        return jsonify({'success': False, 'message': 'Job listing not found or unauthorized'}), 404
    return jsonify({'success': True, 'job': job})

@employer_bp.route('/jobs/<int:job_id>', methods=['PUT'])
@role_required('employer')
def update_job(job_id):
    """Update job listing."""
    user = g.current_user
    job = query_one("SELECT id FROM jobs WHERE id = %s AND employer_id = %s", (job_id, user['id']))
    if not job:
        return jsonify({'success': False, 'message': 'Job not found or unauthorized'}), 404
        
    data = request.get_json() or {}
    title = data.get('title', '').strip()
    category = data.get('category', '').strip()
    job_type = data.get('job_type', 'Full-time')
    experience_level = data.get('experience_level', 'Mid')
    location = data.get('location', '').strip()
    is_remote = bool(data.get('is_remote', False))
    salary_min = data.get('salary_min') or None
    salary_max = data.get('salary_max') or None
    salary_currency = data.get('salary_currency', 'USD')
    description = data.get('description', '').strip()
    responsibilities = data.get('responsibilities', '')
    requirements = data.get('requirements', '')
    benefits = data.get('benefits', '')
    application_deadline = data.get('application_deadline') or None
    status = data.get('status', 'active')
    
    if not title or not category or not location or not description:
        return jsonify({'success': False, 'message': 'Title, category, location, and description are required'}), 400
        
    execute_write(
        """UPDATE jobs SET
            title = %s, category = %s, job_type = %s, experience_level = %s,
            location = %s, is_remote = %s, salary_min = %s, salary_max = %s,
            salary_currency = %s, description = %s, responsibilities = %s,
            requirements = %s, benefits = %s, application_deadline = %s, status = %s
           WHERE id = %s AND employer_id = %s""",
        (title, category, job_type, experience_level, location, is_remote,
         salary_min, salary_max, salary_currency, description, responsibilities,
         requirements, benefits, application_deadline, status, job_id, user['id'])
    )
    
    updated_job = query_one("SELECT * FROM jobs WHERE id = %s", (job_id,))
    return jsonify({'success': True, 'message': 'Job updated successfully', 'job': updated_job})

@employer_bp.route('/jobs/<int:job_id>', methods=['DELETE'])
@role_required('employer')
def delete_job(job_id):
    """Delete an employer job listing."""
    user = g.current_user
    job = query_one("SELECT id FROM jobs WHERE id = %s AND employer_id = %s", (job_id, user['id']))
    if not job:
        return jsonify({'success': False, 'message': 'Job not found or unauthorized'}), 404
        
    execute_write("DELETE FROM jobs WHERE id = %s AND employer_id = %s", (job_id, user['id']))
    return jsonify({'success': True, 'message': 'Job listing deleted successfully'})

@employer_bp.route('/jobs/<int:job_id>/status', methods=['PATCH'])
@role_required('employer')
def toggle_job_status(job_id):
    """Close or re-open a job listing."""
    user = g.current_user
    job = query_one("SELECT id, status FROM jobs WHERE id = %s AND employer_id = %s", (job_id, user['id']))
    if not job:
        return jsonify({'success': False, 'message': 'Job not found or unauthorized'}), 404
        
    data = request.get_json() or {}
    new_status = data.get('status')
    if new_status not in ('active', 'closed', 'draft'):
        # Toggle between active and closed
        new_status = 'closed' if job['status'] == 'active' else 'active'
        
    execute_write("UPDATE jobs SET status = %s WHERE id = %s", (new_status, job_id))
    return jsonify({'success': True, 'message': f'Job status changed to {new_status}', 'status': new_status})

# Applicants and Applications Management
@employer_bp.route('/applicants', methods=['GET'])
@employer_bp.route('/jobs/<int:job_id>/applicants', methods=['GET'])
@role_required('employer')
def get_applicants(job_id=None):
    """View applicants for employer jobs with optional job and status filters."""
    user = g.current_user
    filter_job_id = job_id or request.args.get('job_id')
    status_filter = request.args.get('status')
    
    where_clauses = ["j.employer_id = %s"]
    params = [user['id']]
    
    if filter_job_id:
        where_clauses.append("a.job_id = %s")
        params.append(filter_job_id)
        
    if status_filter and status_filter.lower() != 'all':
        where_clauses.append("a.status = %s")
        params.append(status_filter)
        
    where_sql = " AND ".join(where_clauses)
    
    sql = f"""
        SELECT 
            a.id as application_id,
            a.status,
            a.applied_at,
            a.updated_at,
            a.cover_letter,
            a.resume_url as application_resume,
            a.employer_notes,
            j.id as job_id,
            j.title as job_title,
            j.category,
            j.job_type,
            u.id as applicant_id,
            u.first_name,
            u.last_name,
            u.email as applicant_email,
            u.phone as applicant_phone,
            jsp.headline,
            jsp.bio,
            jsp.location as applicant_location,
            jsp.skills as applicant_skills,
            jsp.experience_years,
            jsp.education,
            jsp.resume_url as profile_resume,
            jsp.portfolio_url,
            jsp.github_url,
            jsp.linkedin_url
        FROM applications a
        JOIN jobs j ON a.job_id = j.id
        JOIN users u ON a.job_seeker_id = u.id
        LEFT JOIN job_seeker_profiles jsp ON jsp.user_id = u.id
        WHERE {where_sql}
        ORDER BY a.applied_at DESC
    """
    applicants = query_all(sql, tuple(params))
    return jsonify({'success': True, 'applicants': applicants})

@employer_bp.route('/applications/<int:app_id>/status', methods=['PATCH'])
@role_required('employer')
def update_application_status(app_id):
    """Update status of an applicant (Pending, Shortlisted, Interview, Accepted, Rejected)."""
    user = g.current_user
    data = request.get_json() or {}
    new_status = data.get('status')
    notes = data.get('employer_notes')
    
    valid_statuses = ('Pending', 'Shortlisted', 'Interview', 'Accepted', 'Rejected')
    if new_status not in valid_statuses:
        return jsonify({'success': False, 'message': f'Status must be one of {valid_statuses}'}), 400
        
    # Verify the application belongs to a job posted by this employer
    app = query_one(
        """SELECT a.id, a.job_seeker_id, j.title as job_title, ep.company_name
           FROM applications a
           JOIN jobs j ON a.job_id = j.id
           LEFT JOIN employer_profiles ep ON ep.user_id = j.employer_id
           WHERE a.id = %s AND j.employer_id = %s""",
        (app_id, user['id'])
    )
    if not app:
        return jsonify({'success': False, 'message': 'Application not found or unauthorized'}), 404
        
    if notes is not None:
        execute_write(
            "UPDATE applications SET status = %s, employer_notes = %s WHERE id = %s",
            (new_status, notes, app_id)
        )
    else:
        execute_write("UPDATE applications SET status = %s WHERE id = %s", (new_status, app_id))
        
    # Send notification to applicant
    execute_write(
        """INSERT INTO notifications (user_id, title, message, type, link)
           VALUES (%s, %s, %s, %s, %s)""",
        (
            app['job_seeker_id'],
            f'Application Status: {new_status}',
            f"Your application for '{app['job_title']}' at {app['company_name'] or 'TechCorp'} has been updated to {new_status}.",
            'success' if new_status in ('Shortlisted', 'Accepted') else 'info',
            '/job-seeker/applications'
        )
    )
    
    return jsonify({
        'success': True,
        'message': f'Application status updated to {new_status}',
        'status': new_status
    })

@employer_bp.route('/dashboard-stats', methods=['GET'])
@role_required('employer')
def get_employer_stats():
    """Recruitment metrics and statistics for employer dashboard."""
    user = g.current_user
    
    total_jobs = query_one("SELECT COUNT(*) as c FROM jobs WHERE employer_id = %s", (user['id'],))['c']
    active_jobs = query_one("SELECT COUNT(*) as c FROM jobs WHERE employer_id = %s AND status = 'active'", (user['id'],))['c']
    closed_jobs = query_one("SELECT COUNT(*) as c FROM jobs WHERE employer_id = %s AND status = 'closed'", (user['id'],))['c']
    
    total_applicants = query_one(
        """SELECT COUNT(*) as c 
           FROM applications a
           JOIN jobs j ON a.job_id = j.id
           WHERE j.employer_id = %s""",
        (user['id'],)
    )['c']
    
    shortlisted = query_one(
        """SELECT COUNT(*) as c 
           FROM applications a
           JOIN jobs j ON a.job_id = j.id
           WHERE j.employer_id = %s AND a.status = 'Shortlisted'""",
        (user['id'],)
    )['c']
    
    interviews = query_one(
        """SELECT COUNT(*) as c 
           FROM applications a
           JOIN jobs j ON a.job_id = j.id
           WHERE j.employer_id = %s AND a.status = 'Interview'""",
        (user['id'],)
    )['c']
    
    # Recent applicants
    recent = query_all(
        """SELECT 
            a.id, a.status, a.applied_at,
            j.title as job_title, j.id as job_id,
            u.first_name, u.last_name, u.email,
            jsp.headline
           FROM applications a
           JOIN jobs j ON a.job_id = j.id
           JOIN users u ON a.job_seeker_id = u.id
           LEFT JOIN job_seeker_profiles jsp ON jsp.user_id = u.id
           WHERE j.employer_id = %s
           ORDER BY a.applied_at DESC
           LIMIT 5""",
        (user['id'],)
    )
    
    return jsonify({
        'success': True,
        'stats': {
            'total_jobs': total_jobs,
            'active_jobs': active_jobs,
            'closed_jobs': closed_jobs,
            'total_applicants': total_applicants,
            'shortlisted': shortlisted,
            'interviews': interviews,
            'recent_applicants': recent
        }
    })
