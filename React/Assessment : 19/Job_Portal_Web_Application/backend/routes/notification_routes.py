from flask import Blueprint, jsonify, g
from middleware.auth import token_required
from models.db import query_one, query_all, execute_write

notification_bp = Blueprint('notifications', __name__, url_prefix='/api/notifications')

@notification_bp.route('', methods=['GET'])
@token_required
def get_user_notifications():
    """Retrieve notifications for the authenticated user."""
    user = g.current_user
    sql = """
        SELECT * FROM notifications 
        WHERE user_id = %s 
        ORDER BY created_at DESC 
        LIMIT 20
    """
    notifications = query_all(sql, (user['id'],))
    unread_count = query_one(
        "SELECT COUNT(*) as c FROM notifications WHERE user_id = %s AND is_read = FALSE",
        (user['id'],)
    )['c']
    
    return jsonify({
        'success': True,
        'notifications': notifications,
        'unread_count': unread_count
    })

@notification_bp.route('/<int:notif_id>/read', methods=['PATCH', 'POST'])
@token_required
def mark_notification_read(notif_id):
    """Mark a single notification as read."""
    user = g.current_user
    execute_write(
        "UPDATE notifications SET is_read = TRUE WHERE id = %s AND user_id = %s",
        (notif_id, user['id'])
    )
    return jsonify({'success': True, 'message': 'Notification marked as read'})

@notification_bp.route('/read-all', methods=['POST'])
@token_required
def mark_all_read():
    """Mark all user notifications as read."""
    user = g.current_user
    execute_write(
        "UPDATE notifications SET is_read = TRUE WHERE user_id = %s",
        (user['id'],)
    )
    return jsonify({'success': True, 'message': 'All notifications marked as read'})
