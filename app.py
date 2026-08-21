from flask import Flask, render_template, jsonify, request, session
from flask_login import LoginManager, UserMixin, login_user, login_required, logout_user, current_user
from werkzeug.security import generate_password_hash, check_password_hash
from pymongo import MongoClient
from dotenv import load_dotenv
import os
import json
from datetime import datetime
from bson.objectid import ObjectId

# Load environment variables
load_dotenv()

app = Flask(__name__)

# Configuration
app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY', 'dev-secret-key-change-in-production-use-strong-random-key')
app.config['OMDB_API_KEY'] = '2b4844fb'

# MongoDB Configuration
MONGO_URI = os.environ.get('MONGO_URI', 'mongodb://localhost:27017/Cineverse')
client = MongoClient(MONGO_URI)
db = client.get_database()

# Collections
users_collection = db.users
watchlist_collection = db.watchlist
history_collection = db.history
reminders_collection = db.reminders

# Initialize Flask-Login
login_manager = LoginManager()
login_manager.init_app(app)
login_manager.login_view = 'login'
login_manager.login_message = 'Please log in to access this page.'

# Database initialization
def init_db():
    """Initialize MongoDB collections with indexes"""
    # Create indexes for better query performance
    users_collection.create_index([('username', 1)], unique=True)
    users_collection.create_index([('email', 1)], unique=True)
    watchlist_collection.create_index([('user_id', 1), ('imdb_id', 1)], unique=True)
    watchlist_collection.create_index([('user_id', 1)])
    history_collection.create_index([('user_id', 1)])
    reminders_collection.create_index([('user_id', 1)])
    reminders_collection.create_index([('reminder_time', 1)])

# User model for Flask-Login
class User(UserMixin):
    def __init__(self, id, username, email, name, favorite_genres):
        self.id = id
        self.username = username
        self.email = email
        self.name = name
        self.favorite_genres = favorite_genres

@login_manager.user_loader
def load_user(user_id):
    """Load user by ID for Flask-Login"""
    user_data = users_collection.find_one({'_id': ObjectId(user_id)})
    
    if user_data:
        return User(
            str(user_data['_id']),
            user_data['username'],
            user_data['email'],
            user_data.get('name', ''),
            user_data.get('favorite_genres', [])
        )
    return None

@app.route('/')
def index():
    """Render the main application page"""
    return render_template('index.html')

@app.route('/api/config')
def get_config():
    """Return API configuration to the frontend"""
    return jsonify({
        'omdb_key': app.config['OMDB_API_KEY'],
        'user_logged_in': current_user.is_authenticated,
        'user_name': current_user.name if current_user.is_authenticated else None
    })

@app.route('/health')
def health():
    """Health check endpoint"""
    return jsonify({'status': 'healthy'})

# ============ AUTHENTICATION ENDPOINTS ============

@app.route('/api/auth/register', methods=['POST'])
def register():
    """Register a new user"""
    try:
        data = request.get_json()
        username = data.get('username', '').strip()
        email = data.get('email', '').strip().lower()
        password = data.get('password', '')
        name = data.get('name', '').strip()
        favorite_genres = data.get('favorite_genres', [])
        
        # Validation
        if not username or len(username) < 3:
            return jsonify({'error': 'Username must be at least 3 characters'}), 400
        if not email or '@' not in email:
            return jsonify({'error': 'Invalid email address'}), 400
        if not password or len(password) < 6:
            return jsonify({'error': 'Password must be at least 6 characters'}), 400
        
        # Check if user exists
        existing_user = users_collection.find_one({
            '$or': [{'username': username}, {'email': email}]
        })
        if existing_user:
            return jsonify({'error': 'Username or email already exists'}), 400
        
        # Create user
        password_hash = generate_password_hash(password)
        user_doc = {
            'username': username,
            'email': email,
            'password_hash': password_hash,
            'name': name,
            'favorite_genres': favorite_genres,
            'created_at': datetime.utcnow()
        }
        result = users_collection.insert_one(user_doc)
        
        # Auto-login after registration
        user = load_user(str(result.inserted_id))
        login_user(user)
        
        return jsonify({
            'message': 'Registration successful',
            'user': {
                'id': user.id,
                'username': user.username,
                'name': user.name,
                'favorite_genres': user.favorite_genres
            }
        }), 201
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/auth/login', methods=['POST'])
def login():
    """Login user"""
    try:
        data = request.get_json()
        username_or_email = data.get('username_or_email', '').strip()
        password = data.get('password', '')
        
        if not username_or_email or not password:
            return jsonify({'error': 'Username/email and password required'}), 400
        
        user_data = users_collection.find_one({
            '$or': [{'username': username_or_email}, {'email': username_or_email}]
        })
        
        if not user_data or not check_password_hash(user_data['password_hash'], password):
            return jsonify({'error': 'Invalid credentials'}), 401
        
        user = User(
            str(user_data['_id']),
            user_data['username'],
            user_data['email'],
            user_data.get('name', ''),
            user_data.get('favorite_genres', [])
        )
        login_user(user)
        
        return jsonify({
            'message': 'Login successful',
            'user': {
                'id': user.id,
                'username': user.username,
                'name': user.name,
                'favorite_genres': user.favorite_genres
            }
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/auth/logout', methods=['POST'])
@login_required
def logout():
    """Logout user"""
    logout_user()
    return jsonify({'message': 'Logout successful'}), 200

@app.route('/api/auth/me')
@login_required
def get_current_user():
    """Get current user info"""
    return jsonify({
        'id': current_user.id,
        'username': current_user.username,
        'email': current_user.email,
        'name': current_user.name,
        'favorite_genres': current_user.favorite_genres
    })

# ============ WATCHLIST ENDPOINTS ============

@app.route('/api/watchlist', methods=['GET'])
@login_required
def get_watchlist():
    """Get user's watchlist"""
    items = list(watchlist_collection.find(
        {'user_id': current_user.id}
    ).sort('added_at', -1))
    
    # Convert ObjectId to string and format
    formatted_items = []
    for item in items:
        item['_id'] = str(item['_id'])
        formatted_items.append(item)
    
    return jsonify(formatted_items)

@app.route('/api/watchlist', methods=['POST'])
@login_required
def add_to_watchlist():
    """Add movie to watchlist"""
    try:
        data = request.get_json()
        imdb_id = data.get('imdb_id')
        title = data.get('title')
        year = data.get('year')
        poster = data.get('poster')
        status = data.get('status', 'want')
        notes = data.get('notes', '')
        
        if not imdb_id or not title:
            return jsonify({'error': 'imdb_id and title required'}), 400
        
        # Check if already exists
        existing_item = watchlist_collection.find_one({
            'user_id': current_user.id,
            'imdb_id': imdb_id
        })
        
        if existing_item:
            # Update existing
            watchlist_collection.update_one(
                {'user_id': current_user.id, 'imdb_id': imdb_id},
                {'$set': {'status': status, 'notes': notes}}
            )
        else:
            # Insert new
            watchlist_collection.insert_one({
                'user_id': current_user.id,
                'imdb_id': imdb_id,
                'title': title,
                'year': year,
                'poster': poster,
                'status': status,
                'notes': notes,
                'added_at': datetime.utcnow()
            })
        
        return jsonify({'message': 'Added to watchlist'}), 201
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/watchlist/<imdb_id>', methods=['DELETE'])
@login_required
def remove_from_watchlist(imdb_id):
    """Remove movie from watchlist"""
    watchlist_collection.delete_one({
        'user_id': current_user.id,
        'imdb_id': imdb_id
    })
    
    return jsonify({'message': 'Removed from watchlist'}), 200

@app.route('/api/watchlist/<imdb_id>', methods=['PUT'])
@login_required
def update_watchlist_item(imdb_id):
    """Update watchlist item status/notes"""
    try:
        data = request.get_json()
        status = data.get('status')
        notes = data.get('notes')
        
        update_fields = {}
        if status:
            update_fields['status'] = status
        if notes is not None:
            update_fields['notes'] = notes
        
        if update_fields:
            watchlist_collection.update_one(
                {'user_id': current_user.id, 'imdb_id': imdb_id},
                {'$set': update_fields}
            )
        
        return jsonify({'message': 'Watchlist item updated'}), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# ============ HISTORY ENDPOINTS ============

@app.route('/api/history', methods=['GET'])
@login_required
def get_history():
    """Get user's viewing history"""
    items = list(history_collection.find(
        {'user_id': current_user.id}
    ).sort('viewed_at', -1).limit(50))
    
    # Convert ObjectId to string and format
    formatted_items = []
    for item in items:
        item['_id'] = str(item['_id'])
        formatted_items.append(item)
    
    return jsonify(formatted_items)

@app.route('/api/history', methods=['POST'])
@login_required
def add_to_history():
    """Add movie to viewing history"""
    try:
        data = request.get_json()
        imdb_id = data.get('imdb_id')
        title = data.get('title')
        year = data.get('year')
        poster = data.get('poster')
        
        if not imdb_id or not title:
            return jsonify({'error': 'imdb_id and title required'}), 400
        
        history_collection.insert_one({
            'user_id': current_user.id,
            'imdb_id': imdb_id,
            'title': title,
            'year': year,
            'poster': poster,
            'viewed_at': datetime.utcnow()
        })
        
        return jsonify({'message': 'Added to history'}), 201
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/history', methods=['DELETE'])
@login_required
def clear_history():
    """Clear user's viewing history"""
    history_collection.delete_many({'user_id': current_user.id})
    
    return jsonify({'message': 'History cleared'}), 200

# ============ REMINDERS ENDPOINTS ============

@app.route('/api/reminders', methods=['GET'])
@login_required
def get_reminders():
    """Get user's reminders"""
    items = list(reminders_collection.find(
        {'user_id': current_user.id}
    ).sort('reminder_time', 1))
    
    # Convert ObjectId to string and format
    formatted_items = []
    for item in items:
        item['_id'] = str(item['_id'])
        formatted_items.append(item)
    
    return jsonify(formatted_items)

@app.route('/api/reminders', methods=['POST'])
@login_required
def add_reminder():
    """Add reminder"""
    try:
        data = request.get_json()
        imdb_id = data.get('imdb_id')
        title = data.get('title')
        year = data.get('year')
        poster = data.get('poster')
        reminder_time = data.get('reminder_time')
        
        if not imdb_id or not title or not reminder_time:
            return jsonify({'error': 'imdb_id, title, and reminder_time required'}), 400
        
        reminders_collection.insert_one({
            'user_id': current_user.id,
            'imdb_id': imdb_id,
            'title': title,
            'year': year,
            'poster': poster,
            'reminder_time': datetime.fromisoformat(reminder_time),
            'created_at': datetime.utcnow()
        })
        
        return jsonify({'message': 'Reminder added'}), 201
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/reminders/<reminder_id>', methods=['DELETE'])
@login_required
def delete_reminder(reminder_id):
    """Delete reminder"""
    reminders_collection.delete_one({
        '_id': ObjectId(reminder_id),
        'user_id': current_user.id
    })
    
    return jsonify({'message': 'Reminder deleted'}), 200

if __name__ == '__main__':
    # Initialize database on startup
    init_db()
    app.run(debug=True, host='0.0.0.0', port=5000)
