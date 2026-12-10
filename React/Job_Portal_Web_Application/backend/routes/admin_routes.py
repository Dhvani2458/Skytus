from flask import Blueprint, request, jsonify, g
from middleware.auth import role_required
from models.db import query_one, query_all, execute_write

admin_bp = Blueprint('admin', __name__, url_prefix='/api/admin')

@admin_bp.route('/stats', methods=['GET'])
@role_required('admin')
def get_admin_stats():
    """Retrieve system-wide analytics for Admin Dashboard."""
    total_users = query_one("SELECT COUNT(*) as c FROM users")['c']
    seekers_count = query_one("SELECT COUNT(*) as c FROM users WHERE role = 'job_seeker'")['c']
    employers_count = query_one("SELECT COUNT(*) as c FROM users WHERE role = 'employer'")['c']
    
    total_jobs = query_one("SELECT COUNT(*) as c FROM jobs")['c']
    active_jobs = query_one("SELECT COUNT(*) as c FROM jobs WHERE status = 'active' AND is_approved = TRUE")['c']
    pending_approval_jobs = query_one("SELECT COUNT(*) as c FROM jobs WHERE is_approved = FALSE")['c']
    
    total_apps = query_one("SELECT COUNT(*) as c FROM applications")['c']
    
    recent_users = query_all(
        "SELECT id, email, role, first_name, last_name, is_active, created_at FROM users ORDER BY created_at DESC LIMIT 5"
    )
    recent_jobs = query_all(
        """SELECT j.id, j.title, j.category, j.status, j.is_approved, j.created_at, ep.company_name
           FROM jobs j
           JOIN users u ON j.employer_id = u.id
           LEFT JOIN employer_profiles ep ON ep.user_id = u.id
           ORDER BY j.created_at DESC LIMIT 5"""
    )
    
    return jsonify({
        'success': True,
        'stats': {
            'total_users': total_users,
            'total_job_seekers': seekers_count,
            'total_employers': employers_count,
            'total_jobs': total_jobs,
            'active_jobs': active_jobs,
            'pending_approval_jobs': pending_approval_jobs,
            'total_applications': total_apps,
            'recent_users': recent_users,
            'recent_jobs': recent_jobs
        }
    })

# User Management APIs
@admin_bp.route('/users', methods=['GET'])
@role_required('admin')
def get_users():
    """List and search all users with role and status filtering."""
    role = request.args.get('role', '').strip()
    search = request.args.get('search', '').strip()
    status = request.args.get('status', '').strip()
    
    where_clauses = ["1=1"]
    params = []
    
    if role and role.lower() != 'all':
        where_clauses.append("u.role = %s")
        params.append(role)
        
    if status in ('active', 'inactive'):
        where_clauses.append("u.is_active = %s")
        params.append(True if status == 'active' else False)
        
    if search:
        where_clauses.append("(u.email LIKE %s OR u.first_name LIKE %s OR u.last_name LIKE %s OR ep.company_name LIKE %s)")
        p = f"%{search}%"
        params.extend([p, p, p, p])
        
    where_sql = " AND ".join(where_clauses)
    
    sql = f"""
        SELECT 
            u.id, u.email, u.role, u.first_name, u.last_name, u.phone, u.is_active, u.created_at,
            ep.company_name,
            jsp.headline
        FROM users u
        LEFT JOIN employer_profiles ep ON ep.user_id = u.id
        LEFT JOIN job_seeker_profiles jsp ON jsp.user_id = u.id
        WHERE {where_sql}
        ORDER BY u.created_at DESC
    """
    users = query_all(sql, tuple(params))
    return jsonify({'success': True, 'users': users})

@admin_bp.route('/users/<int:user_id>/status', methods=['PATCH'])
@role_required('admin')
def toggle_user_status(user_id):
    """Activate or deactivate user account."""
    admin_user = g.current_user
    if user_id == admin_user['id']:
        return jsonify({'success': False, 'message': 'Admin cannot deactivate their own account'}), 400
        
    user = query_one("SELECT id, is_active, role FROM users WHERE id = %s", (user_id,))
    if not user:
        return jsonify({'success': False, 'message': 'User not found'}), 404
        
    data = request.get_json() or {}
    if 'is_active' in data:
        new_status = bool(data['is_active'])
    else:
        new_status = not user['is_active']
        
    execute_write("UPDATE users SET is_active = %s WHERE id = %s", (new_status, user_id))
    return jsonify({
        'success': True,
        'message': f'User account {"activated" if new_status else "deactivated"} successfully',
        'is_active': new_status
    })

@admin_bp.route('/users/<int:user_id>', methods=['DELETE'])
@role_required('admin')
def delete_user(user_id):
    """Delete a user account."""
    admin_user = g.current_user
    if user_id == admin_user['id']:
        return jsonify({'success': False, 'message': 'Admin cannot delete their own account'}), 400
        
    user = query_one("SELECT id FROM users WHERE id = %s", (user_id,))
    if not user:
        return jsonify({'success': False, 'message': 'User not found'}), 404
        
    execute_write("DELETE FROM users WHERE id = %s", (user_id,))
    return jsonify({'success': True, 'message': 'User deleted successfully'})

# Job Management APIs
@admin_bp.route('/jobs', methods=['GET'])
@role_required('admin')
def get_all_jobs():
    """List all jobs with filters for status, approval, category, search."""
    search = request.args.get('search', '').strip()
    status = request.args.get('status', '').strip()
    approval = request.args.get('approval', '').strip()
    
    where_clauses = ["1=1"]
    params = []
    
    if search:
        where_clauses.append("(j.title LIKE %s OR ep.company_name LIKE %s OR j.category LIKE %s)")
        p = f"%{search}%"
        params.extend([p, p, p])
        
    if status and status.lower() != 'all':
        where_clauses.append("j.status = %s")
        params.append(status)
        
    if approval in ('approved', 'rejected', 'pending'):
        if approval == 'approved':
            where_clauses.append("j.is_approved = TRUE")
        else:
            where_clauses.append("j.is_approved = FALSE")
            
    where_sql = " AND ".join(where_clauses)
    
    sql = f"""
        SELECT 
            j.*,
            COALESCE(ep.company_name, CONCAT(u.first_name, ' ', u.last_name)) as company_name,
            u.email as employer_email,
            (SELECT COUNT(*) FROM applications a WHERE a.job_id = j.id) as applicant_count
        FROM jobs j
        JOIN users u ON j.employer_id = u.id
        LEFT JOIN employer_profiles ep ON ep.user_id = u.id
        WHERE {where_sql}
        ORDER BY j.created_at DESC
    """
    jobs = query_all(sql, tuple(params))
    return jsonify({'success': True, 'jobs': jobs})

@admin_bp.route('/jobs/<int:job_id>/approval', methods=['PATCH'])
@role_required('admin')
def update_job_approval(job_id):
    """Approve or reject a job listing."""
    job = query_one("SELECT id, employer_id, title FROM jobs WHERE id = %s", (job_id,))
    if not job:
        return jsonify({'success': False, 'message': 'Job not found'}), 404
        
    data = request.get_json() or {}
    is_approved = bool(data.get('is_approved', True))
    
    execute_write("UPDATE jobs SET is_approved = %s WHERE id = %s", (is_approved, job_id))
    
    # Notify employer
    status_label = "approved and published" if is_approved else "rejected by admin moderation"
    execute_write(
        """INSERT INTO notifications (user_id, title, message, type, link)
           VALUES (%s, %s, %s, %s, %s)""",
        (
            job['employer_id'],
            f"Job Listing {status_label.capitalize()}",
            f"Your job posting '{job['title']}' has been {status_label}.",
            'success' if is_approved else 'warning',
            '/employer/jobs'
        )
    )
    
    return jsonify({
        'success': True,
        'message': f'Job has been {"approved" if is_approved else "rejected"}',
        'is_approved': is_approved
    })

@admin_bp.route('/jobs/<int:job_id>/featured', methods=['PATCH'])
@role_required('admin')
def toggle_job_featured(job_id):
    """Toggle job featured status."""
    job = query_one("SELECT id, is_featured FROM jobs WHERE id = %s", (job_id,))
    if not job:
        return jsonify({'success': False, 'message': 'Job not found'}), 404
        
    data = request.get_json() or {}
    is_featured = data.get('is_featured')
    if is_featured is None:
        is_featured = not job['is_featured']
    else:
        is_featured = bool(is_featured)
        
    execute_write("UPDATE jobs SET is_featured = %s WHERE id = %s", (is_featured, job_id))
    return jsonify({'success': True, 'is_featured': is_featured})

@admin_bp.route('/jobs/<int:job_id>', methods=['DELETE'])
@role_required('admin')
def delete_job_as_admin(job_id):
    """Delete fraudulent or inappropriate job listing."""
    job = query_one("SELECT id, employer_id, title FROM jobs WHERE id = %s", (job_id,))
    if not job:
        return jsonify({'success': False, 'message': 'Job not found'}), 404
        
    execute_write("DELETE FROM jobs WHERE id = %s", (job_id,))
    return jsonify({'success': True, 'message': 'Job listing permanently deleted'})

# Application Management APIs
@admin_bp.route('/applications', methods=['GET'])
@role_required('admin')
def get_all_applications():
    """View all applications on the platform."""
    status = request.args.get('status', '').strip()
    search = request.args.get('search', '').strip()
    
    where_clauses = ["1=1"]
    params = []
    
    if status and status.lower() != 'all':
        where_clauses.append("a.status = %s")
        params.append(status)
        
    if search:
        where_clauses.append("(j.title LIKE %s OR ep.company_name LIKE %s OR u.first_name LIKE %s OR u.last_name LIKE %s OR u.email LIKE %s)")
        p = f"%{search}%"
        params.extend([p, p, p, p, p])
        
    where_sql = " AND ".join(where_clauses)
    
    sql = f"""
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
            COALESCE(ep.company_name, CONCAT(emp.first_name, ' ', emp.last_name)) as company_name,
            u.id as applicant_id,
            u.first_name as applicant_first_name,
            u.last_name as applicant_last_name,
            u.email as applicant_email
        FROM applications a
        JOIN jobs j ON a.job_id = j.id
        JOIN users u ON a.job_seeker_id = u.id
        JOIN users emp ON j.employer_id = emp.id
        LEFT JOIN employer_profiles ep ON ep.user_id = emp.id
        WHERE {where_sql}
        ORDER BY a.applied_at DESC
    """
    apps = query_all(sql, tuple(params))
    return jsonify({'success': True, 'applications': apps})
