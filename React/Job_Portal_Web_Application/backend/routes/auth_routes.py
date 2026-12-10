from flask import Blueprint, request, jsonify, g
from werkzeug.security import generate_password_hash, check_password_hash
from middleware.auth import token_required, generate_token
from models.db import query_one, execute_write

auth_bp = Blueprint('auth', __name__, url_prefix='/api/auth')

@auth_bp.route('/register', methods=['POST'])
def register():
    """Register a new Job Seeker or Employer account."""
    data = request.get_json() or {}
    
    email = data.get('email', '').strip().lower()
    password = data.get('password', '')
    role = data.get('role', 'job_seeker').strip().lower()
    first_name = data.get('first_name', '').strip()
    last_name = data.get('last_name', '').strip()
    phone = data.get('phone', '').strip()
    company_name = data.get('company_name', '').strip()
    
    # Validation
    if not email or '@' not in email:
        return jsonify({'success': False, 'message': 'A valid email address is required'}), 400
    if not password or len(password) < 6:
        return jsonify({'success': False, 'message': 'Password must be at least 6 characters'}), 400
    if not first_name or not last_name:
        return jsonify({'success': False, 'message': 'First name and last name are required'}), 400
    if role not in ('job_seeker', 'employer'):
        return jsonify({'success': False, 'message': 'Role must be either job_seeker or employer'}), 400
    if role == 'employer' and not company_name:
        return jsonify({'success': False, 'message': 'Company name is required for employer registration'}), 400
    
    # Check if email is already taken
    existing = query_one("SELECT id FROM users WHERE email = %s", (email,))
    if existing:
        return jsonify({'success': False, 'message': 'An account with this email already exists'}), 409
    
    # Hash password & create user
    password_hash = generate_password_hash(password)
    res = execute_write(
        """INSERT INTO users (email, password_hash, role, first_name, last_name, phone, is_active)
           VALUES (%s, %s, %s, %s, %s, %s, TRUE)""",
        (email, password_hash, role, first_name, last_name, phone or None)
    )
    user_id = res['last_id']
    
    # Create associated profile record
    if role == 'employer':
        execute_write(
            """INSERT INTO employer_profiles (user_id, company_name, industry, location)
               VALUES (%s, %s, %s, %s)""",
            (user_id, company_name, data.get('industry', ''), data.get('location', ''))
        )
    else:
        execute_write(
            """INSERT INTO job_seeker_profiles (user_id, headline, location, skills)
               VALUES (%s, %s, %s, %s)""",
            (user_id, data.get('headline', ''), data.get('location', ''), data.get('skills', ''))
        )
    
    # Create welcome notification
    execute_write(
        """INSERT INTO notifications (user_id, title, message, type)
           VALUES (%s, %s, %s, 'info')""",
        (user_id, 'Welcome to JobSphere!', f'Welcome {first_name}! Your account has been created successfully.')
    )
    
    token = generate_token(user_id, role, email)
    return jsonify({
        'success': True,
        'message': 'Account registered successfully',
        'token': token,
        'user': {
            'id': user_id,
            'email': email,
            'role': role,
            'first_name': first_name,
            'last_name': last_name,
            'phone': phone
        }
    }), 201

@auth_bp.route('/login', methods=['POST'])
def login():
    """Authenticate user with email and password."""
    data = request.get_json() or {}
    email = data.get('email', '').strip().lower()
    password = data.get('password', '')
    
    if not email or not password:
        return jsonify({'success': False, 'message': 'Email and password are required'}), 400
    
    user = query_one(
        """SELECT id, email, password_hash, role, first_name, last_name, phone, is_active
           FROM users WHERE email = %s""",
        (email,)
    )
    
    if not user or not check_password_hash(user['password_hash'], password):
        return jsonify({'success': False, 'message': 'Invalid email or password'}), 401
    
    if not user['is_active']:
        return jsonify({'success': False, 'message': 'Your account has been deactivated. Please contact admin.'}), 403
    
    # Fetch profile based on role
    profile = None
    if user['role'] == 'employer':
        profile = query_one("SELECT * FROM employer_profiles WHERE user_id = %s", (user['id'],))
    elif user['role'] == 'job_seeker':
        profile = query_one("SELECT * FROM job_seeker_profiles WHERE user_id = %s", (user['id'],))
    
    token = generate_token(user['id'], user['role'], user['email'])
    
    user_data = {
        'id': user['id'],
        'email': user['email'],
        'role': user['role'],
        'first_name': user['first_name'],
        'last_name': user['last_name'],
        'phone': user['phone'],
        'profile': profile
    }
    
    return jsonify({
        'success': True,
        'message': 'Login successful',
        'token': token,
        'user': user_data
    }), 200

@auth_bp.route('/me', methods=['GET'])
@token_required
def get_current_user():
    """Return authenticated user and profile information."""
    user = g.current_user
    profile = None
    if user['role'] == 'employer':
        profile = query_one("SELECT * FROM employer_profiles WHERE user_id = %s", (user['id'],))
    elif user['role'] == 'job_seeker':
        profile = query_one("SELECT * FROM job_seeker_profiles WHERE user_id = %s", (user['id'],))
    
    return jsonify({
        'success': True,
        'user': {
            'id': user['id'],
            'email': user['email'],
            'role': user['role'],
            'first_name': user['first_name'],
            'last_name': user['last_name'],
            'phone': user['phone'],
            'profile': profile
        }
    })

@auth_bp.route('/change-password', methods=['POST'])
@token_required
def change_password():
    """Change password for the authenticated user."""
    user = g.current_user
    data = request.get_json() or {}
    current_password = data.get('current_password', '')
    new_password = data.get('new_password', '')
    
    if not current_password or not new_password:
        return jsonify({'success': False, 'message': 'Current password and new password are required'}), 400
        
    if len(new_password) < 6:
        return jsonify({'success': False, 'message': 'New password must be at least 6 characters long'}), 400
        
    # Fetch user password hash from DB
    db_user = query_one("SELECT password_hash FROM users WHERE id = %s", (user['id'],))
    if not db_user or not check_password_hash(db_user['password_hash'], current_password):
        return jsonify({'success': False, 'message': 'Incorrect current password'}), 400
        
    new_hash = generate_password_hash(new_password)
    execute_write("UPDATE users SET password_hash = %s WHERE id = %s", (new_hash, user['id']))
    
    # Notification
    execute_write(
        """INSERT INTO notifications (user_id, title, message, type)
           VALUES (%s, 'Password Changed', 'Your account password was updated successfully.', 'info')""",
        (user['id'],)
    )
    
    return jsonify({'success': True, 'message': 'Password updated successfully!'})

@auth_bp.route('/logout', methods=['POST'])
def logout():
    """Client-side token clearing acknowledgement."""
    return jsonify({'success': True, 'message': 'Logged out successfully'})
