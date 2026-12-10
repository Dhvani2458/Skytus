import os
import uuid
from flask import Blueprint, request, jsonify, g, send_from_directory
from werkzeug.utils import secure_filename
from config import Config
from middleware.auth import role_required
from models.db import query_one, query_all, execute_write

seeker_bp = Blueprint('seeker', __name__, url_prefix='/api/seeker')

def allowed_resume(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in Config.ALLOWED_RESUME_EXTENSIONS

@seeker_bp.route('/profile', methods=['GET'])
@role_required('job_seeker')
def get_profile():
    """Retrieve current job seeker profile and user data."""
    user = g.current_user
    profile = query_one("SELECT * FROM job_seeker_profiles WHERE user_id = %s", (user['id'],))
    return jsonify({
        'success': True,
        'user': user,
        'profile': profile or {}
    })

@seeker_bp.route('/profile', methods=['PUT'])
@role_required('job_seeker')
def update_profile():
    """Update job seeker personal details and profile."""
    user = g.current_user
    data = request.get_json() or {}
    
    first_name = data.get('first_name', user['first_name']).strip()
    last_name = data.get('last_name', user['last_name']).strip()
    phone = data.get('phone', user['phone'])
    
    headline = data.get('headline', '')
    bio = data.get('bio', '')
    location = data.get('location', '')
    skills = data.get('skills', '')
    experience_years = int(data.get('experience_years', 0))
    education = data.get('education', '')
    portfolio_url = data.get('portfolio_url', '')
    github_url = data.get('github_url', '')
    linkedin_url = data.get('linkedin_url', '')
    
    # Update users table
    execute_write(
        "UPDATE users SET first_name = %s, last_name = %s, phone = %s WHERE id = %s",
        (first_name, last_name, phone, user['id'])
    )
    
    # Update or insert job_seeker_profiles
    existing = query_one("SELECT id FROM job_seeker_profiles WHERE user_id = %s", (user['id'],))
    if existing:
        execute_write(
            """UPDATE job_seeker_profiles SET
                headline = %s, bio = %s, location = %s, skills = %s,
                experience_years = %s, education = %s, portfolio_url = %s,
                github_url = %s, linkedin_url = %s
               WHERE user_id = %s""",
            (headline, bio, location, skills, experience_years, education,
             portfolio_url, github_url, linkedin_url, user['id'])
        )
    else:
        execute_write(
            """INSERT INTO job_seeker_profiles
               (user_id, headline, bio, location, skills, experience_years, education, portfolio_url, github_url, linkedin_url)
               VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)""",
            (user_id, headline, bio, location, skills, experience_years, education,
             portfolio_url, github_url, linkedin_url)
        )
        
    updated_profile = query_one("SELECT * FROM job_seeker_profiles WHERE user_id = %s", (user['id'],))
    updated_user = query_one("SELECT id, email, role, first_name, last_name, phone FROM users WHERE id = %s", (user['id'],))
    
    return jsonify({
        'success': True,
        'message': 'Profile updated successfully',
        'user': updated_user,
        'profile': updated_profile
    })

@seeker_bp.route('/resume', methods=['POST'])
@role_required('job_seeker')
def upload_resume():
    """Upload resume document (PDF, DOC, DOCX)."""
    user = g.current_user
    if 'resume' not in request.files:
        return jsonify({'success': False, 'message': 'No resume file provided'}), 400
        
    file = request.files['resume']
    if file.filename == '':
        return jsonify({'success': False, 'message': 'Empty file selected'}), 400
        
    if not allowed_resume(file.filename):
        return jsonify({'success': False, 'message': 'Invalid file format. Only PDF, DOC, and DOCX are allowed.'}), 400
        
    os.makedirs(Config.RESUME_UPLOAD_FOLDER, exist_ok=True)
    original_filename = secure_filename(file.filename)
    extension = original_filename.rsplit('.', 1)[1].lower()
    unique_filename = f"resume_{user['id']}_{uuid.uuid4().hex[:8]}.{extension}"
    save_path = os.path.join(Config.RESUME_UPLOAD_FOLDER, unique_filename)
    file.save(save_path)
    
    resume_url = f"uploads/resumes/{unique_filename}"
    
    execute_write(
        "UPDATE job_seeker_profiles SET resume_url = %s, resume_filename = %s WHERE user_id = %s",
        (resume_url, original_filename, user['id'])
    )
    
    return jsonify({
        'success': True,
        'message': 'Resume uploaded successfully',
        'resume_url': resume_url,
        'resume_filename': original_filename
    })

@seeker_bp.route('/apply', methods=['POST'])
@role_required('job_seeker')
def apply_job():
    """Submit application for a job with duplicate prevention."""
    user = g.current_user
    data = request.get_json() or {}
    job_id = data.get('job_id')
    cover_letter = data.get('cover_letter', '').strip()
    
    if not job_id:
        return jsonify({'success': False, 'message': 'Job ID is required'}), 400
        
    # Check if job exists and is open
    job = query_one(
        """SELECT j.*, ep.company_name, u.id as employer_id, u.email as employer_email 
           FROM jobs j
           JOIN users u ON j.employer_id = u.id
           LEFT JOIN employer_profiles ep ON ep.user_id = u.id
           WHERE j.id = %s""",
        (job_id,)
    )
    if not job:
        return jsonify({'success': False, 'message': 'Job does not exist'}), 404
        
    if job['status'] != 'active' or not job['is_approved']:
        return jsonify({'success': False, 'message': 'This job is no longer accepting applications'}), 400
        
    # Check if already applied
    existing_app = query_one(
        "SELECT id, status FROM applications WHERE job_id = %s AND job_seeker_id = %s",
        (job_id, user['id'])
    )
    if existing_app:
        return jsonify({
            'success': False,
            'message': f'You have already applied for this job. Current status: {existing_app["status"]}'
        }), 409
        
    # Get user's resume URL
    profile = query_one("SELECT resume_url FROM job_seeker_profiles WHERE user_id = %s", (user['id'],))
    resume_url = data.get('resume_url') or (profile['resume_url'] if profile else None)
    
    # Create application record
    res = execute_write(
        """INSERT INTO applications (job_id, job_seeker_id, status, cover_letter, resume_url)
           VALUES (%s, %s, 'Pending', %s, %s)""",
        (job_id, user['id'], cover_letter, resume_url)
    )
    app_id = res['last_id']
    
    # Notify employer
    execute_write(
        """INSERT INTO notifications (user_id, title, message, type, link)
           VALUES (%s, %s, %s, 'info', %s)""",
        (
            job['employer_id'],
            'New Job Application',
            f"{user['first_name']} {user['last_name']} submitted an application for '{job['title']}'.",
            f"/employer/jobs/{job_id}/applicants"
        )
    )
    
    # Notify seeker
    execute_write(
        """INSERT INTO notifications (user_id, title, message, type, link)
           VALUES (%s, %s, %s, 'success', %s)""",
        (
            user['id'],
            'Application Submitted',
            f"You applied for '{job['title']}' at {job['company_name'] or 'TechCorp'}.",
            '/job-seeker/applications'
        )
    )
    
    return jsonify({
        'success': True,
        'message': 'Application submitted successfully!',
        'application_id': app_id
    }), 201

@seeker_bp.route('/applications', methods=['GET'])
@role_required('job_seeker')
def get_my_applications():
    """Retrieve all applications submitted by the current job seeker."""
    user = g.current_user
    sql = """
        SELECT 
            a.id as application_id,
            a.status,
            a.applied_at,
            a.updated_at,
            a.cover_letter,
            a.resume_url,
            j.id as job_id,
            j.title as job_title,
            j.category,
            j.job_type,
            j.location as job_location,
            j.is_remote,
            j.salary_min,
            j.salary_max,
            j.salary_currency,
            j.status as job_status,
            COALESCE(ep.company_name, CONCAT(u.first_name, ' ', u.last_name)) as company_name,
            ep.company_logo
        FROM applications a
        JOIN jobs j ON a.job_id = j.id
        JOIN users u ON j.employer_id = u.id
        LEFT JOIN employer_profiles ep ON ep.user_id = u.id
        WHERE a.job_seeker_id = %s
        ORDER BY a.applied_at DESC
    """
    apps = query_all(sql, (user['id'],))
    return jsonify({'success': True, 'applications': apps})

@seeker_bp.route('/applications/<int:app_id>/withdraw', methods=['POST', 'PUT'])
@role_required('job_seeker')
def withdraw_application(app_id):
    """Withdraw an application submitted by the current user."""
    user = g.current_user
    app = query_one(
        "SELECT id, status, job_id FROM applications WHERE id = %s AND job_seeker_id = %s",
        (app_id, user['id'])
    )
    if not app:
        return jsonify({'success': False, 'message': 'Application not found'}), 404
        
    if app['status'] in ('Withdrawn', 'Rejected'):
        return jsonify({'success': False, 'message': f'Application is already {app["status"]}'}), 400
        
    execute_write("UPDATE applications SET status = 'Withdrawn' WHERE id = %s", (app_id,))
    
    return jsonify({'success': True, 'message': 'Application has been withdrawn'})

@seeker_bp.route('/saved-jobs', methods=['GET'])
@role_required('job_seeker')
def get_saved_jobs():
    """Retrieve all jobs saved/bookmarked by current user."""
    user = g.current_user
    sql = """
        SELECT 
            sj.id as saved_id,
            sj.saved_at,
            j.*,
            COALESCE(ep.company_name, CONCAT(u.first_name, ' ', u.last_name)) as company_name,
            ep.company_logo,
            ep.industry as company_industry,
            (SELECT COUNT(*) FROM applications a WHERE a.job_id = j.id AND a.job_seeker_id = %s) > 0 as has_applied
        FROM saved_jobs sj
        JOIN jobs j ON sj.job_id = j.id
        JOIN users u ON j.employer_id = u.id
        LEFT JOIN employer_profiles ep ON ep.user_id = u.id
        WHERE sj.user_id = %s
        ORDER BY sj.saved_at DESC
    """
    saved = query_all(sql, (user['id'], user['id']))
    return jsonify({'success': True, 'saved_jobs': saved})

@seeker_bp.route('/saved-jobs/<int:job_id>', methods=['POST'])
@role_required('job_seeker')
def save_job(job_id):
    """Bookmark a job."""
    user = g.current_user
    job = query_one("SELECT id FROM jobs WHERE id = %s", (job_id,))
    if not job:
        return jsonify({'success': False, 'message': 'Job not found'}), 404
        
    existing = query_one("SELECT id FROM saved_jobs WHERE user_id = %s AND job_id = %s", (user['id'], job_id))
    if existing:
        return jsonify({'success': True, 'message': 'Job already saved', 'saved_id': existing['id']})
        
    res = execute_write("INSERT INTO saved_jobs (user_id, job_id) VALUES (%s, %s)", (user['id'], job_id))
    return jsonify({'success': True, 'message': 'Job bookmarked', 'saved_id': res['last_id']})

@seeker_bp.route('/saved-jobs/<int:job_id>', methods=['DELETE'])
@role_required('job_seeker')
def unsave_job(job_id):
    """Remove bookmark."""
    user = g.current_user
    execute_write("DELETE FROM saved_jobs WHERE user_id = %s AND job_id = %s", (user['id'], job_id))
    return jsonify({'success': True, 'message': 'Job removed from saved list'})

@seeker_bp.route('/dashboard-stats', methods=['GET'])
@role_required('job_seeker')
def get_seeker_stats():
    """Metrics and statistics for Job Seeker dashboard."""
    user = g.current_user
    
    total_apps = query_one("SELECT COUNT(*) as c FROM applications WHERE job_seeker_id = %s", (user['id'],))['c']
    shortlisted = query_one("SELECT COUNT(*) as c FROM applications WHERE job_seeker_id = %s AND status = 'Shortlisted'", (user['id'],))['c']
    interviews = query_one("SELECT COUNT(*) as c FROM applications WHERE job_seeker_id = %s AND status = 'Interview'", (user['id'],))['c']
    saved_count = query_one("SELECT COUNT(*) as c FROM saved_jobs WHERE user_id = %s", (user['id'],))['c']
    
    # Recent applications
    recent_apps = query_all(
        """SELECT a.id, a.status, a.applied_at, j.title, j.id as job_id, ep.company_name
           FROM applications a
           JOIN jobs j ON a.job_id = j.id
           JOIN users u ON j.employer_id = u.id
           LEFT JOIN employer_profiles ep ON ep.user_id = u.id
           WHERE a.job_seeker_id = %s
           ORDER BY a.applied_at DESC
           LIMIT 5""",
        (user['id'],)
    )
    
    return jsonify({
        'success': True,
        'stats': {
            'total_applications': total_apps,
            'shortlisted': shortlisted,
            'interviews': interviews,
            'saved_jobs': saved_count,
            'recent_applications': recent_apps
        }
    })
