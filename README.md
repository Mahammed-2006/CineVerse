# CineVerse - Movie & TV Show Discovery Platform

A full-stack web application for discovering and tracking movies and TV shows. Built with Flask, MongoDB, and modern frontend technologies, CineVerse offers personalized recommendations, watchlist management, viewing history, and daily challenges.

## Features

### Core Features
- **Movie & TV Show Discovery** - Browse trending content, search by title, and explore personalized recommendations
- **Watchlist Management** - Save movies and shows to your watchlist with status tracking (want to watch, watching, watched)
- **Viewing History** - Automatically track what you've watched with timestamps
- **Personalized Reminders** - Set reminders for when to watch specific content
- **Daily Challenges** - Curated daily movie/TV show suggestions with streak tracking
- **Multi-language Support** - Interface available in English, Hindi, Spanish, and French
- **Advanced Filtering** - Filter by genre, type, year range, IMDb rating, language, and runtime

### User Experience
- **Responsive Design** - Works seamlessly on desktop and mobile devices
- **Dark/Light Themes** - Automatic theme detection with manual override
- **Interactive UI** - Modern interface with smooth animations and transitions
- **Genre Preferences** - Select favorite genres during signup for personalized recommendations
- **Profile Statistics** - View your watching stats, favorite genres, and progress

### Technical Features
- **Secure Authentication** - User registration, login, and session management with password hashing
- **RESTful API** - Well-organized backend endpoints for all functionality
- **MongoDB Integration** - Efficient data storage with proper indexing
- **Environment Configuration** - Easy setup with .env file
- **Health Check Endpoint** - Monitoring and deployment readiness

## Tech Stack

### Backend
- **Python 3.8+** - Core programming language
- **Flask 3.0.0** - Lightweight web framework
- **Flask-Login** - User authentication and session management
- **PyMongo 4.6.1** - MongoDB driver
- **python-dotenv** - Environment variable management
- **Werkzeug** - Security utilities including password hashing
- **OMDb API** - Movie and TV show metadata

### Frontend
- **HTML5** - Semantic markup
- **CSS3** - Custom styling with CSS variables for theming
- **Vanilla JavaScript** - Interactive UI components
- **Google Fonts** - Inter and Bebas Neue typography
- **Responsive Design** - Mobile-first approach

### Database
- **MongoDB** - Document database for flexible data storage
  - Collections: users, watchlist, history, reminders

## Project Structure

```
CineVerse-movies/
├── app.py                  # Main Flask application
├── requirements.txt        # Python dependencies
├── .env.example           # Environment variables template
├── cineverse.db           # MongoDB data file (if using embedded MongoDB)
├── movie-discovery-app.html # Static HTML version (reference)
├── templates/
│   └── index.html         # Main HTML template
├── static/
│   ├── css/
│   │   └── style.css      # Stylesheet
│   └── js/
│       └── app.js         # Frontend logic
└── .vscode/
    └── launch.json        # VS Code debugger configuration
```

### Key Backend Components (`app.py`)
- **Authentication System** - Registration, login, logout, session management
- **Watchlist Endpoints** - Add, remove, update, and retrieve watchlist items
- **History Endpoints** - Track viewing history and clear history
- **Reminders System** - Set and manage content reminders
- **Health Check** - `/health` endpoint for monitoring
- **Configuration** - Environment-based settings for port, secret keys, database URI
- **Database Initialization** - Automatic index creation for performance

### Frontend Components
- **Authentication Screen** - Login/Register modal with form validation
- **Navigation Bar** - Search, language selector, filters, user profile
- **Main Content Area** - Movie/TV show grid with sorting options
- **Detail Panel** - Detailed view of selected content
- **Profile Panel** - User statistics, history, and watchlist management
- **Reminder Panel** - View and manage content reminders
- **Responsive Layout** - Adapts to mobile, tablet, and desktop screens

## Setup Instructions

### Prerequisites
- Python 3.8 or higher installed
- MongoDB installed and running (local or cloud instance like MongoDB Atlas)
- Modern web browser (Chrome, Firefox, Safari, Edge)

### Backend Setup
1. **Clone the repository** (if not already done)
   ```bash
   git clone <repository-url>
   cd CineVerse-movies
   ```

2. **Create and activate a virtual environment**
   ```bash
   # Windows
   python -m venv venv
   venv\Scripts\activate
   
   # Unix/macOS
   python -m venv venv
   source venv/bin/activate
   ```

3. **Install Python dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Configure environment variables**
   ```bash
   # Copy the example file
   cp .env.example .env
   
   # Edit .env with your settings (optional - defaults work for local development)
   # SECRET_KEY=your-secret-key-here
   # MONGO_URI=mongodb://localhost:27017/Cineverse
   # OMDB_API_KEY=your-omdb-api-key (optional, default key included)
   ```

5. **Run the Flask application**
   ```bash
   python app.py
   # or for development with auto-reload:
   # flask --app app run --debug
   ```
   
   The server will start on `http://localhost:5000` by default

### Frontend Access
Once the backend is running, open your web browser and navigate to:
```
http://localhost:5000
```

The frontend is served directly by the Flask backend through the `/` route which renders `templates/index.html`.

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user information

### Watchlist
- `GET /api/watchlist` - Get user's watchlist
- `POST /api/watchlist` - Add item to watchlist
- `DELETE /api/watchlist/<imdb_id>` - Remove item from watchlist
- `PUT /api/watchlist/<imdb_id>` - Update watchlist item status/notes

### History
- `GET /api/history` - Get user's viewing history
- `POST /api/history` - Add item to history
- `DELETE /api/history` - Clear user's history

### Reminders
- `GET /api/reminders` - Get user's reminders
- `POST /api/reminders` - Add a reminder
- `DELETE /api/reminders/<reminder_id>` - Delete a reminder

### Health
- `GET /health` - Health check endpoint
- `GET /api/config` - Get frontend configuration (OMDb key, auth status)

## Database Schema

### Users Collection
```javascript
{
  _id: ObjectId,
  username: string (unique),
  email: string (unique),
  password_hash: string,
  name: string,
  favorite_genres: array of strings,
  created_at: timestamp
}
```

### Watchlist Collection
```javascript
{
  _id: ObjectId,
  user_id: ObjectId (ref to users),
  imdb_id: string,
  title: string,
  year: string,
  poster: string (URL),
  status: string (want/watching/watched),
  notes: string,
  added_at: timestamp
}
```

### History Collection
```javascript
{
  _id: ObjectId,
  user_id: ObjectId (ref to users),
  imdb_id: string,
  title: string,
  year: string,
  poster: string (URL),
  viewed_at: timestamp
}
```

### Reminders Collection
```javascript
{
  _id: ObjectId,
  user_id: ObjectId (ref to users),
  imdb_id: string,
  title: string,
  year: string,
  poster: string (URL),
  reminder_time: timestamp,
  created_at: timestamp
}
```

## Features in Detail

### Authentication System
- Secure password hashing using bcrypt via Werkzeug
- Session-based authentication with Flask-Login
- Form validation for registration and login
- Protected routes requiring authentication
- Automatic login after registration

### Watchlist Functionality
- Add movies/shows with status tracking
- Update status (want to watch → watching → watched)
- Add personal notes to watchlist items
- Prevent duplicate entries for same user/IMDb ID
- Export/import watchlist functionality (in UI)

### History Tracking
- Automatic recording of viewed content
- Timestamp-based tracking
- Limit to recent 50 items for performance
- One-click history clearing

### Reminder System
- Set reminders for specific content
- Date/time-based reminders
- View upcoming reminders in panel
- Delete reminders when no longer needed

### Discovery & Filtering
- Trending content on homepage load
- Search functionality (would connect to OMDb API)
- Multiple filter types:
  - Genre (dynamic based on available content)
  - Type (Movie, TV Series, Mini-Series)
  - Year Range (slider controls)
  - IMDb Rating (minimum rating filter)
  - Language (dropdown selection)
  - Runtime (short/standard/long categories)
- Sort options (relevance, rating, year, title)

### User Profile & Statistics
- Avatar display with username fallback
- Join date tracking
- Watching statistics:
  - Total movies/shows watched
  - Average IMDb rating of watched content
  - Favorite genre calculation
  - Genre breakdown visualization
- Tabbed interface for stats/history/watchlist

## Configuration

### Environment Variables (.env file)
| Variable | Description | Default |
|----------|-------------|---------|
| `SECRET_KEY` | Flask session secret key | `dev-secret-key-change-in-production-use-strong-random-key` |
| `MONGO_URI` | MongoDB connection string | `mongodb://localhost:27017/Cineverse` |
| `OMDB_API_KEY` | OMDb API key for movie data | `2b4844fb` (demo key) |

### Application Configuration (in app.py)
- Port: 5000 (configurable via app.run())
- Debug: True during development
- Host: 0.0.0.0 (accessible on network)

## Deployment Notes

### Development
- Run with `python app.py` for automatic reload on changes
- MongoDB should be running locally on default port
- Frontend served directly by Flask templates

### Production
1. Set `SECRET_KEY` to a strong random value
2. Consider using a production WSGI server (gunicorn, uWSGI)
3. Disable debug mode (`debug=False`)
4. Use environment-specific configuration
5. Ensure MongoDB is properly secured and backed up
6. Consider rate limiting for public endpoints
7. Use a reverse proxy (nginx, Apache) for SSL termination

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

Please ensure your code follows the existing style and includes appropriate tests for new functionality.

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgments

- OMDb API for movie and TV show data
- Flask community for excellent documentation and extensions
- MongoDB for flexible data storage
- Google Fonts for beautiful typography
- The open source community for inspiration and tools

---
*CineVerse - Discover, Track, Enjoy*