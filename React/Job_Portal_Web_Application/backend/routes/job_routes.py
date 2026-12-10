from flask import Blueprint, request, jsonify
from middleware.auth import decode_token
from models.db import query_one, query_all

job_bp = Blueprint('jobs', __name__, url_prefix='/api/jobs')

def get_optional_user_id():
    """Extract user_id if valid Bearer token is provided in Authorization header."""
    auth_header = request.headers.get('Authorization', None)
    if auth_header and auth_header.startswith('Bearer '):
        token = auth_header.split(' ')[1]
        payload = decode_token(token)
        if payload and 'sub' in payload:
            try:
                return int(payload['sub'])
            except (ValueError, TypeError):
                return None
    return None

@job_bp.route('', methods=['GET'])
def get_jobs():
    """Search, filter, and paginate jobs."""
    keyword = request.args.get('keyword', '').strip()
    location = request.args.get('location', '').strip()
    category = request.args.get('category', '').strip()
    job_type = request.args.get('job_type', '').strip()
    experience = request.args.get('experience', '').strip()
    is_remote = request.args.get('is_remote', '').strip()
    min_salary = request.args.get('min_salary', '').strip()
    sort = request.args.get('sort', 'newest').strip()
    
    try:
        page = max(1, int(request.args.get('page', 1)))
        limit = max(1, min(50, int(request.args.get('limit', 9))))
    except ValueError:
        page, limit = 1, 9
    
    offset = (page - 1) * limit
    
    # Base query
    where_clauses = ["j.status = 'active'", "j.is_approved = TRUE"]
    params = []
    
    if keyword:
        where_clauses.append("(j.title LIKE %s OR j.description LIKE %s OR ep.company_name LIKE %s OR j.category LIKE %s)")
        kw_param = f"%{keyword}%"
        params.extend([kw_param, kw_param, kw_param, kw_param])
        
    if location:
        where_clauses.append("(j.location LIKE %s OR (j.is_remote = TRUE AND %s = 'remote'))")
        params.extend([f"%{location}%", location.lower()])
        
    if category and category.lower() != 'all':
        where_clauses.append("j.category = %s")
        params.append(category)
        
    if job_type and job_type.lower() != 'all':
        where_clauses.append("j.job_type = %s")
        params.append(job_type)
        
    if experience and experience.lower() != 'all':
        where_clauses.append("j.experience_level = %s")
        params.append(experience)
        
    if is_remote in ('true', '1'):
        where_clauses.append("j.is_remote = TRUE")
        
    if min_salary:
        try:
            val = float(min_salary)
            where_clauses.append("(j.salary_max >= %s OR j.salary_min >= %s)")
            params.extend([val, val])
        except ValueError:
            pass
            
    where_sql = " AND ".join(where_clauses)
    
    # Sorting
    sort_sql = "j.created_at DESC"
    if sort == 'oldest':
        sort_sql = "j.created_at ASC"
    elif sort == 'salary_high':
        sort_sql = "COALESCE(j.salary_max, j.salary_min, 0) DESC"
    elif sort == 'salary_low':
        sort_sql = "COALESCE(j.salary_min, j.salary_max, 99999999) ASC"
    elif sort == 'deadline':
        sort_sql = "COALESCE(j.application_deadline, '2099-12-31') ASC"
        
    # Count total
    count_sql = f"""
        SELECT COUNT(*) as total
        FROM jobs j
        JOIN users u ON j.employer_id = u.id
        LEFT JOIN employer_profiles ep ON ep.user_id = u.id
        WHERE {where_sql}
    """
    count_res = query_one(count_sql, tuple(params))
    total_jobs = count_res['total'] if count_res else 0
    
    # Query items
    query_sql = f"""
        SELECT 
            j.*,
            COALESCE(ep.company_name, CONCAT(u.first_name, ' ', u.last_name)) as company_name,
            ep.company_logo,
            ep.company_website,
            ep.industry as company_industry,
            (SELECT COUNT(*) FROM applications a WHERE a.job_id = j.id) as applicant_count
        FROM jobs j
        JOIN users u ON j.employer_id = u.id
        LEFT JOIN employer_profiles ep ON ep.user_id = u.id
        WHERE {where_sql}
        ORDER BY j.is_featured DESC, {sort_sql}
        LIMIT %s OFFSET %s
    """
    paged_params = list(params) + [limit, offset]
    jobs = query_all(query_sql, tuple(paged_params))
    
    # Check if current user has saved or applied to each job
    current_user_id = get_optional_user_id()
    if current_user_id and jobs:
        job_ids = [j['id'] for j in jobs]
        format_strings = ','.join(['%s'] * len(job_ids))
        
        # Saved jobs check
        saved_records = query_all(
            f"SELECT job_id FROM saved_jobs WHERE user_id = %s AND job_id IN ({format_strings})",
            [current_user_id] + job_ids
        )
        saved_set = {r['job_id'] for r in saved_records}
        
        # Applied jobs check
        applied_records = query_all(
            f"SELECT job_id, status FROM applications WHERE job_seeker_id = %s AND job_id IN ({format_strings})",
            [current_user_id] + job_ids
        )
        applied_map = {r['job_id']: r['status'] for r in applied_records}
        
        for job in jobs:
            job['is_saved'] = job['id'] in saved_set
            job['has_applied'] = job['id'] in applied_map
            job['application_status'] = applied_map.get(job['id'])
    else:
        for job in jobs:
            job['is_saved'] = False
            job['has_applied'] = False
            job['application_status'] = None
            
    return jsonify({
        'success': True,
        'jobs': jobs,
        'pagination': {
            'total': total_jobs,
            'page': page,
            'limit': limit,
            'total_pages': max(1, (total_jobs + limit - 1) // limit)
        }
    })

@job_bp.route('/<int:job_id>', methods=['GET'])
def get_job_details(job_id):
    """Retrieve detailed information for a single job listing."""
    sql = """
        SELECT 
            j.*,
            COALESCE(ep.company_name, CONCAT(u.first_name, ' ', u.last_name)) as company_name,
            ep.company_description,
            ep.company_website,
            ep.company_logo,
            ep.company_size,
            ep.founded_year,
            ep.industry as company_industry,
            u.email as employer_email,
            (SELECT COUNT(*) FROM applications a WHERE a.job_id = j.id) as applicant_count
        FROM jobs j
        JOIN users u ON j.employer_id = u.id
        LEFT JOIN employer_profiles ep ON ep.user_id = u.id
        WHERE j.id = %s
    """
    job = query_one(sql, (job_id,))
    if not job:
        return jsonify({'success': False, 'message': 'Job not found'}), 404
        
    current_user_id = get_optional_user_id()
    job['is_saved'] = False
    job['has_applied'] = False
    job['application_status'] = None
    
    if current_user_id:
        saved = query_one("SELECT id FROM saved_jobs WHERE user_id = %s AND job_id = %s", (current_user_id, job_id))
        if saved:
            job['is_saved'] = True
            
        applied = query_one(
            "SELECT id, status, applied_at FROM applications WHERE job_seeker_id = %s AND job_id = %s",
            (current_user_id, job_id)
        )
        if applied:
            job['has_applied'] = True
            job['application_status'] = applied['status']
            job['applied_at'] = applied['applied_at']
            
    return jsonify({'success': True, 'job': job})

@job_bp.route('/featured', methods=['GET'])
def get_featured_jobs():
    """Get featured jobs for the homepage."""
    limit = int(request.args.get('limit', 6))
    sql = """
        SELECT 
            j.*,
            COALESCE(ep.company_name, CONCAT(u.first_name, ' ', u.last_name)) as company_name,
            ep.company_logo,
            ep.industry as company_industry,
            (SELECT COUNT(*) FROM applications a WHERE a.job_id = j.id) as applicant_count
        FROM jobs j
        JOIN users u ON j.employer_id = u.id
        LEFT JOIN employer_profiles ep ON ep.user_id = u.id
        WHERE j.status = 'active' AND j.is_approved = TRUE
        ORDER BY j.is_featured DESC, j.created_at DESC
        LIMIT %s
    """
    jobs = query_all(sql, (limit,))
    
    current_user_id = get_optional_user_id()
    if current_user_id and jobs:
        job_ids = [j['id'] for j in jobs]
        format_strings = ','.join(['%s'] * len(job_ids))
        saved_records = query_all(
            f"SELECT job_id FROM saved_jobs WHERE user_id = %s AND job_id IN ({format_strings})",
            [current_user_id] + job_ids
        )
        saved_set = {r['job_id'] for r in saved_records}
        for j in jobs:
            j['is_saved'] = j['id'] in saved_set
    else:
        for j in jobs:
            j['is_saved'] = False
            
    return jsonify({'success': True, 'jobs': jobs})

@job_bp.route('/categories', methods=['GET'])
def get_categories():
    """Retrieve job categories with active job counts."""
    sql = """
        SELECT category, COUNT(*) as count
        FROM jobs
        WHERE status = 'active' AND is_approved = TRUE
        GROUP BY category
        ORDER BY count DESC
    """
    cats = query_all(sql)
    return jsonify({'success': True, 'categories': cats})

@job_bp.route('/top-companies', methods=['GET'])
def get_top_companies():
    """Retrieve companies actively hiring on JobSphere."""
    sql = """
        SELECT 
            ep.id,
            ep.company_name,
            ep.company_website,
            ep.company_description,
            ep.company_logo,
            ep.industry,
            ep.location,
            COUNT(j.id) as active_jobs
        FROM employer_profiles ep
        JOIN users u ON ep.user_id = u.id
        LEFT JOIN jobs j ON j.employer_id = u.id AND j.status = 'active' AND j.is_approved = TRUE
        WHERE u.is_active = TRUE
        GROUP BY ep.id, ep.company_name, ep.company_website, ep.company_description, ep.company_logo, ep.industry, ep.location
        HAVING active_jobs > 0
        ORDER BY active_jobs DESC
        LIMIT 6
    """
    companies = query_all(sql)
    return jsonify({'success': True, 'companies': companies})

@job_bp.route('/platform-stats', methods=['GET'])
def get_platform_stats():
    """Homepage metrics and live platform statistics."""
    jobs_count = query_one("SELECT COUNT(*) as c FROM jobs WHERE status = 'active' AND is_approved = TRUE")['c']
    companies_count = query_one("SELECT COUNT(*) as c FROM users WHERE role = 'employer' AND is_active = TRUE")['c']
    seekers_count = query_one("SELECT COUNT(*) as c FROM users WHERE role = 'job_seeker' AND is_active = TRUE")['c']
    apps_count = query_one("SELECT COUNT(*) as c FROM applications")['c']
    
    return jsonify({
        'success': True,
        'stats': {
            'total_jobs': jobs_count,
            'total_companies': companies_count,
            'total_job_seekers': seekers_count,
            'total_applications': apps_count
        }
    })
