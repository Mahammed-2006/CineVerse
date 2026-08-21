# CodeMentor AI - AI-Integrated Code Testing & Mentorship Platform

An AI-powered platform where users submit code, receive AI analysis, skill rankings, and personalized improvement tips. Beginners get structured learning roadmaps, and admins can oversee all users' progress.

## Features

### Core Features
- **Code Submission**: Submit code in multiple languages with AI-powered analysis
- **Skill Ranking**: Get ranked as Beginner, Intermediate, Advanced, or Expert
- **Personalized Roadmaps**: Auto-generated learning paths for beginners
- **Progress Tracking**: Timeline view of all submissions and improvements
- **Daily Challenges**: Daily coding problems to maintain consistency
- **Streak Tracking**: Track daily challenge completion streaks

### User Panel
- Profile with current rank and level
- Submission history with scores
- Roadmap progress with checkable milestones
- Progress timeline with dated entries
- Daily challenge display and submission

### Admin Panel
- View all users with search/filter
- Full user journey view (code + review history)
- Add manual notes to user progress
- Search by language or rank

## Tech Stack

### Backend
- **FastAPI**: Modern async Python web framework
- **MongoDB**: Flexible document database via Beanie ODM
- **Motor**: Async MongoDB driver
- **JWT**: Token-based authentication
- **Anthropic Claude API**: AI code analysis and roadmap generation

### Frontend
- **React**: Component-based UI
- **TailwindCSS**: Utility-first styling
- **Monaco Editor**: Code editor component
- **React Router**: Client-side routing
- **Axios**: HTTP client

## Project Structure

```
backend/
├── app/
│   ├── core/
│   │   ├── config.py          # Configuration settings
│   │   ├── database.py        # MongoDB connection
│   │   └── security.py       # JWT and password hashing
│   ├── models/
│   │   ├── user.py            # User model
│   │   ├── submission.py      # Code submission model
│   │   ├── roadmap.py         # Learning roadmap model
│   │   ├── progress_log.py    # Progress tracking model
│   │   ├── daily_challenge.py # Daily challenge model
│   │   └── challenge_attempt.py # Challenge attempt model
│   ├── routes/
│   │   ├── auth.py            # Authentication endpoints
│   │   ├── submissions.py     # Code submission endpoints
│   │   ├── roadmaps.py        # Roadmap endpoints
│   │   ├── progress.py        # Progress tracking endpoints
│   │   ├── challenges.py      # Daily challenge endpoints
│   │   └── admin.py           # Admin panel endpoints
│   └── services/
│       └── ai_service.py      # AI integration (Claude API)
├── main.py                    # FastAPI application entry point
├── requirements.txt           # Python dependencies
└── .env.example              # Environment variables template

frontend/
├── src/
│   ├── components/            # Reusable components
│   ├── context/
│   │   └── AuthContext.jsx   # Authentication context
│   ├── pages/
│   │   ├── Login.jsx         # Login page
│   │   ├── Signup.jsx        # Signup page
│   │   ├── Dashboard.jsx     # Main dashboard
│   │   ├── Submit.jsx        # Code submission page
│   │   ├── Roadmaps.jsx      # Roadmap view
│   │   ├── Progress.jsx      # Progress timeline
│   │   └── Admin.jsx         # Admin panel
│   ├── services/
│   │   └── api.js            # API client
│   ├── App.jsx               # Main app component
│   └── index.js              # React entry point
├── public/
│   └── index.html            # HTML template
├── package.json              # Node dependencies
├── tailwind.config.js        # Tailwind configuration
└── .env.example              # Environment variables template
```

## Setup Instructions

### Prerequisites
- Python 3.8 or higher
- Node.js 16 or higher
- MongoDB (local or MongoDB Atlas)

### Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Create virtual environment:**
   ```bash
   python -m venv venv
   venv\Scripts\activate  # On Windows
   source venv/bin/activate  # On Unix
   ```

3. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Configure environment variables:**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` with your settings:
   ```
   MONGODB_URI=mongodb://localhost:27017/codementor
   JWT_SECRET_KEY=your-secret-key-change-this
   JWT_ALGORITHM=HS256
   ANTHROPIC_API_KEY=your-anthropic-api-key
   ```

5. **Run the backend:**
   ```bash
   uvicorn main:app --reload
   ```
   Backend will run on `http://localhost:8000`

### Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` if needed:
   ```
   REACT_APP_API_URL=http://localhost:8000
   ```

4. **Run the frontend:**
   ```bash
   npm start
   ```
   Frontend will run on `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/auth/signup` - User registration
- `POST /api/auth/login` - User login

### Submissions
- `POST /api/submissions/submit` - Submit code for analysis
- `GET /api/submissions/history` - Get user's submission history
- `GET /api/submissions/{id}` - Get specific submission

### Roadmaps
- `GET /api/roadmaps/` - Get user's roadmaps
- `GET /api/roadmaps/{id}` - Get specific roadmap
- `PUT /api/roadmaps/{id}/milestone` - Update milestone status

### Progress
- `GET /api/progress/` - Get progress timeline

### Daily Challenges
- `GET /api/challenges/today` - Get today's challenge
- `POST /api/challenges/{id}/submit` - Submit challenge solution
- `GET /api/challenges/streak` - Get current streak

### Admin
- `GET /api/admin/users` - List all users (with search)
- `GET /api/admin/users/{id}` - Get user detail and journey
- `POST /api/admin/users/{id}/note` - Add admin note

## Database Schema

### Users
- name, email, password_hash, role (user/admin)
- primary_language, current_level
- created_at timestamp

### Submissions
- user_id, language, code_text, source
- submitted_at timestamp
- embedded ai_review (score, rank_label, strengths, weaknesses, tips)

### Roadmaps
- user_id, language, generated_at
- current_step, milestones array

### Progress Log
- user_id, note, linked_submission_id
- logged_at timestamp

### Daily Challenges
- language, difficulty, problem_text
- date_assigned timestamp

### Challenge Attempts
- user_id, challenge_id, submission_id
- completed, attempted_at timestamp

## AI Integration

The platform uses Anthropic's Claude API for:
1. **Code Analysis**: Evaluates code quality, assigns scores and ranks
2. **Roadmap Generation**: Creates personalized learning paths
3. **Challenge Generation**: Creates daily coding problems

Mock responses are available when API key is not configured.

## Usage

1. **Sign up** as a new user
2. **Submit code** in your preferred language
3. **View AI analysis** with score, rank, and improvement tips
4. **Track progress** in the timeline view
5. **Follow your roadmap** if you're a beginner
6.Complete **daily challenges** to maintain your streak

## Admin Usage

1. Create an admin user (set role to "admin" in database)
2. Login as admin
3. Access **Admin Panel** from dashboard
4. View all users and their complete journey
5. Add notes to guide users

## Development Notes

- The backend uses async/await throughout for performance
- MongoDB indexes should be added for production (email, user_id + timestamps)
- Rate limiting should be added for AI calls in production
- CORS is enabled for all origins in development - restrict in production

## License

This project is for educational purposes.
