# CineVerse - Movie & TV Show Discovery Web App

A full-featured movie and TV show discovery web application built with Flask, featuring a dark cinematic theme, AI-powered recommendations, and comprehensive movie database integration.

## Features

### Core Functionality
- **Search**: Search for movies and TV shows with real-time debounced search
- **Filtering**: Advanced filters by genre, type, year range, rating, language, and runtime
- **Discovery Modes**: 
  - Surprise Me (random genre/year combinations)
  - Hidden Gems (highly rated indie/classic films)
  - Binge-Worthy (popular TV series)
  - New Releases (recent movies)

### AI-Powered Features
- **Mood-Based Recommendations**: Get personalized suggestions based on your mood
- **AI Plot Insights**: Get AI-generated reasons to watch a movie
- **"Because You Liked"**: Smart recommendations based on your viewing history
- *Note: AI features require a Claude API key*
- we are correct not addind any of AI API keys and you can add your self 

### User Features
- **Profile Setup**: Personalized experience with favorite genres
- **Watchlist**: Track movies you want to watch, are watching, or have finished
- **Viewing History**: Automatically track movies you've viewed
- **Reminders**: Set reminders to watch specific movies
- **Notes**: Add personal notes to watchlist items
- **Export/Import**: Export watchlist as TXT or JSON, import from JSON

### Movie Details
- **Comprehensive Info**: IMDb ratings, Metascore, Rotten Tomatoes scores
- **Cast & Crew**: View actors, directors, and writers
- **TV Show Info**: Season information, show status (ongoing/ended)
- **Trailers**: Direct links to YouTube trailers
- **Where to Watch**: Integration with JustWatch for streaming availability
- **Awards**: Display award information

### Multi-Language Support
- English, Hindi, Spanish, French
- Full UI localization

### Responsive Design
- Mobile-friendly with bottom navigation
- Tablet and desktop optimized layouts
- Touch-friendly interactions

## Project Structure

```
movies project/
├── app.py                      # Flask application main file
├── requirements.txt            # Python dependencies
├── README.md                   # This file
├── templates/
│   └── index.html             # Main HTML template
└── static/
    ├── css/
    │   └── style.css          # All application styles
    └── js/
        └── app.js             # All application logic
```

## Setup Instructions

### Prerequisites
- Python 3.8 or higher
- pip (Python package manager)
- MongoDB (for user authentication and data persistence)

### Installation

1. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

2. **Set up environment variables:**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

3. **Run the application:**
   ```bash
   python app.py
   ```

4. **Access the application:**
   Open your browser and navigate to `http://localhost:5000`

## Configuration

### API Keys

**OMDb API Key**: The application uses the OMDb API for movie data. The API key is configured in `app.py`:
```python
app.config['OMDB_API_KEY'] = '2b4844fb'
```

**Claude API Key (Optional)**: For AI-powered features, you can add your Claude API key during profile setup or in the settings. This enables:
- Mood-based recommendations
- AI plot insights
- "Because You Liked" suggestions

### Environment Variables

You can set these environment variables for production:
- `SECRET_KEY`: Flask secret key for session management
- `MONGO_URI`: MongoDB connection string
- `OMDB_API_KEY`: OMDb API key (overrides the default in app.py)

## API Endpoints

### `/`
- **Method**: GET
- **Description**: Renders the main application page

### `/api/config`
- **Method**: GET
- **Description**: Returns API configuration (OMDb key) to the frontend
- **Response**: JSON with `omdb_key` field

### `/health`
- **Method**: GET
- **Description**: Health check endpoint
- **Response**: JSON with `status: healthy`

### Authentication Endpoints
- `POST /api/register` - User registration
- `POST /api/login` - User login
- `POST /api/logout` - User logout
- `GET /api/user` - Get current user info

## Technology Stack

### Backend
- **Flask 3.0.0**: Python web framework
- **Flask-Login 0.6.3**: User authentication
- **Flask-WTF 1.2.1**: Form handling
- **MongoDB**: Database for user data
- **Werkzeug 3.0.1**: WSGI utility library

### Frontend
- **Vanilla JavaScript**: No frameworks, pure JS
- **CSS3**: Custom styling with CSS variables
- **HTML5**: Semantic markup

### External APIs
- **OMDb API**: Movie and TV show database
- **Anthropic Claude API**: AI-powered features (optional)
- **YouTube**: Trailer links
- **JustWatch**: Streaming availability

## Data Persistence

User data is stored in MongoDB:
- User profiles and authentication
- Watchlist with status and notes
- Viewing history
- Reminders

Browser localStorage is used for:
- UI preferences
- Language preference
- Temporary session data

## Development

### Running in Debug Mode
The application runs in debug mode by default. For production:
```python
# In app.py, change:
app.run(debug=False, host='0.0.0.0', port=5000)
```

### Adding New Features
- Backend routes: Add to `app.py`
- Frontend logic: Add to `static/js/app.js`
- Styling: Add to `static/css/style.css`
- HTML templates: Modify `templates/index.html`

## Browser Compatibility

- Chrome/Edge (recommended)
- Firefox
- Safari
- Mobile browsers (iOS Safari, Chrome Mobile)

## License

This project is for educational purposes. The OMDb API and Claude API have their own terms of service.

## Support

For issues or questions, please check the browser console for error messages and ensure all dependencies are properly installed.
