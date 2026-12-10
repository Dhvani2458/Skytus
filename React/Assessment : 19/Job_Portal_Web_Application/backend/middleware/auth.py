import jwt
from datetime import datetime, timedelta, timezone
from functools import wraps
from flask import request, jsonify, g
from config import Config
from models.db import query_one

def generate_token(user_id, role, email):
    """Generate a signed JWT token valid for Config.JWT_EXPIRATION_HOURS."""
    payload = {
        'sub': str(user_id),
        'role': role,
        'email': email,
        'iat': datetime.now(timezone.utc),
        'exp': datetime.now(timezone.utc) + timedelta(hours=Config.JWT_EXPIRATION_HOURS)
    }
    return jwt.encode(payload, Config.SECRET_KEY, algorithm='HS256')

def decode_token(token):
    """Decode and validate JWT token."""
    try:
        return jwt.decode(token, Config.SECRET_KEY, algorithms=['HS256'])
    except Exception:
        return None

def token_required(f):
    """Decorator to require a valid JWT token on protected endpoints."""
    @wraps(f)
    def decorated(*args, **kwargs):
        auth_header = request.headers.get('Authorization', None)
        if not auth_header:
            return jsonify({'success': False, 'message': 'Authorization header is missing'}), 401
        
        parts = auth_header.split()
        if len(parts) != 2 or parts[0].lower() != 'bearer':
            return jsonify({'success': False, 'message': 'Invalid token format. Expected Bearer <token>'}), 401
        
        token = parts[1]
        payload = decode_token(token)
        if not payload:
            return jsonify({'success': False, 'message': 'Token is invalid or expired. Please log in again.'}), 401
        
        # Verify user exists and is active in MySQL
        user_id = int(payload['sub'])
        user = query_one(
            "SELECT id, email, role, first_name, last_name, phone, is_active FROM users WHERE id = %s",
            (user_id,)
        )
        if not user or not user.get('is_active'):
            return jsonify({'success': False, 'message': 'User account not found or deactivated'}), 401
        
        g.current_user = user
        return f(*args, **kwargs)
    return decorated

def role_required(*allowed_roles):
    """Decorator to enforce role-based access control (RBAC)."""
    def decorator(f):
        @wraps(f)
        @token_required
        def decorated(*args, **kwargs):
            user = g.current_user
            if user['role'] not in allowed_roles:
                return jsonify({
                    'success': False,
                    'message': f'Access forbidden: required role {list(allowed_roles)}, current role {user["role"]}'
                }), 403
            return f(*args, **kwargs)
        return decorated
    return decorator
