from flask_jwt_extended import JWTManager, create_access_token, create_refresh_token, jwt_required, get_jwt_identity, get_jwt
from werkzeug.security import generate_password_hash, check_password_hash
from models import User
from database import db
from datetime import timedelta, datetime
import bcrypt

jwt = JWTManager()

# JWT Configuration
JWT_ACCESS_TOKEN_EXPIRES = timedelta(hours=24)
JWT_REFRESH_TOKEN_EXPIRES = timedelta(days=30)

# Role-based permissions
ROLE_PERMISSIONS = {
    'admin': ['create', 'read', 'update', 'delete', 'manage_users', 'view_reports'],
    'manager': ['create', 'read', 'update', 'delete', 'view_reports'],
    'operator': ['create', 'read', 'update'],
    'viewer': ['read']
}

def init_auth(app):
    """Initialize authentication with Flask app"""
    jwt.init_app(app)
    
    # Create default admin user if not exists
    with app.app_context():
        create_default_users()

def create_default_users():
    """Create default users for testing"""
    try:
        # Check if admin user exists
        admin_user = User.query.filter_by(username='admin').first()
        if not admin_user:
            admin_user = User(
                username='admin',
                email='admin@inventory.com',
                password_hash=generate_password_hash('admin123'),
                role='admin'
            )
            db.session.add(admin_user)
        
        # Create manager user
        manager_user = User.query.filter_by(username='manager').first()
        if not manager_user:
            manager_user = User(
                username='manager',
                email='manager@inventory.com',
                password_hash=generate_password_hash('manager123'),
                role='manager'
            )
            db.session.add(manager_user)
        
        # Create operator user
        operator_user = User.query.filter_by(username='operator').first()
        if not operator_user:
            operator_user = User(
                username='operator',
                email='operator@inventory.com',
                password_hash=generate_password_hash('operator123'),
                role='operator'
            )
            db.session.add(operator_user)
        
        db.session.commit()
        print("Default users created successfully")
    except Exception as e:
        print(f"Error creating default users: {e}")
        db.session.rollback()

def authenticate_user(username, password):
    """Authenticate user with username and password"""
    user = User.query.filter_by(username=username, is_active=True).first()
    if user and check_password_hash(user.password_hash, password):
        # Update last login
        user.last_login = datetime.utcnow()
        db.session.commit()
        return user
    return None

def create_tokens(user):
    """Create access and refresh tokens for user"""
    additional_claims = {
        'role': user.role,
        'user_id': user.user_id,
        'username': user.username
    }
    
    access_token = create_access_token(
        identity=user.user_id,
        additional_claims=additional_claims,
        expires_delta=JWT_ACCESS_TOKEN_EXPIRES
    )
    
    refresh_token = create_refresh_token(
        identity=user.user_id,
        expires_delta=JWT_REFRESH_TOKEN_EXPIRES
    )
    
    return access_token, refresh_token

def check_permission(required_permission):
    """Decorator to check if user has required permission"""
    def decorator(f):
        def wrapper(*args, **kwargs):
            current_user_id = get_jwt_identity()
            claims = get_jwt()
            user_role = claims.get('role', 'viewer')
            
            user_permissions = ROLE_PERMISSIONS.get(user_role, [])
            
            if required_permission not in user_permissions:
                return {'error': 'Insufficient permissions'}, 403
            
            return f(*args, **kwargs)
        return wrapper
    return decorator

def get_current_user():
    """Get current user from JWT token"""
    try:
        user_id = get_jwt_identity()
        return User.query.get(user_id)
    except:
        return None

def hash_password(password):
    """Hash password using bcrypt"""
    return generate_password_hash(password)

def verify_password(password, password_hash):
    """Verify password against hash"""
    return check_password_hash(password_hash, password)

# JWT error handlers
@jwt.expired_token_loader
def expired_token_callback(jwt_header, jwt_payload):
    return {'error': 'Token has expired'}, 401

@jwt.invalid_token_loader
def invalid_token_callback(error):
    return {'error': 'Invalid token'}, 401

@jwt.unauthorized_loader
def missing_token_callback(error):
    return {'error': 'Authorization token is required'}, 401