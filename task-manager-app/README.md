# Task Management Web Application

A full-stack task management application built with Node.js, Express, PostgreSQL, and vanilla JavaScript. Features a modern, responsive UI with authentication, CRUD operations, filtering, and real-time statistics.

## 🚀 Features

### Core Features
- ✅ **Create, Read, Update, Delete (CRUD)** tasks
- 📊 **Real-time Statistics Dashboard** showing task counts by status
- 🔍 **Filter Tasks** by status (Pending, In Progress, Completed)
- 📱 **Fully Responsive Design** for mobile, tablet, and desktop
- 🎨 **Modern UI** with smooth animations and transitions

### Bonus Features
- 🔐 **User Authentication** with JWT (Register, Login, Logout)
- 👤 **User-specific Tasks** - authenticated users see only their tasks
- 📝 **Input Validation** on both frontend and backend
- 🎯 **RESTful API Design** with proper status codes
- 🔒 **Security Best Practices** (password hashing, JWT tokens)

## 🛠️ Tech Stack

### Backend
- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** PostgreSQL
- **Authentication:** JWT (JSON Web Tokens)
- **Password Hashing:** bcryptjs
- **Validation:** express-validator

### Frontend
- **HTML5** - Semantic markup
- **CSS3** - Modern styling with CSS Grid & Flexbox
- **JavaScript (ES6+)** - Vanilla JS, no frameworks
- **Google Fonts** - Inter font family

## 📋 Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** (v14 or higher) - [Download](https://nodejs.org/)
- **PostgreSQL** (v12 or higher) - [Download](https://www.postgresql.org/download/)
- **npm** or **yarn** package manager

## 🔧 Installation

### 1. Clone the Repository
```bash
git clone <repository-url>
cd task-manager-app
```

### 2. Backend Setup

Navigate to the backend directory:
```bash
cd backend
```

Install dependencies:
```bash
npm install
```

Create environment file:
```bash
cp .env.example .env
```

Edit `.env` file with your PostgreSQL credentials:
```env
PORT=3000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=5432
DB_NAME=task_manager
DB_USER=postgres
DB_PASSWORD=your_password

JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRES_IN=24h
```

### 3. Database Setup

Create the database:
```bash
createdb task_manager
```

Or using psql:
```sql
psql -U postgres
CREATE DATABASE task_manager;
\q
```

Initialize database schema:
```bash
node config/initDb.js
```

### 4. Frontend Setup

The frontend is static HTML/CSS/JS, so no build step is required. Simply open `frontend/index.html` in a browser, or use a local server:

```bash
cd frontend
# Using Python
python -m http.server 8000

# Or using Node.js http-server
npx http-server -p 8000
```

## 🚀 Running the Application

### Start the Backend Server
```bash
cd backend
npm start
```

The API will be available at `http://localhost:3000`

### Start the Frontend
Open `frontend/index.html` in your browser or run a local server:
```bash
cd frontend
npx http-server -p 8000
```

Visit `http://localhost:8000` in your browser.

## 📚 API Documentation

### Base URL
```
http://localhost:3000/api
```

### Authentication Endpoints

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": 1,
      "username": "johndoe",
      "email": "john@example.com",
      "created_at": "2024-01-31T10:00:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

#### Get Current User Profile
```http
GET /api/auth/me
Authorization: Bearer <token>
```

### Task Endpoints

#### Get All Tasks
```http
GET /api/tasks
Authorization: Bearer <token> (optional)

# Filter by status
GET /api/tasks?status=pending
```

**Response:**
```json
{
  "success": true,
  "count": 2,
  "data": [
    {
      "id": 1,
      "title": "Complete project documentation",
      "description": "Write comprehensive README",
      "status": "in-progress",
      "user_id": 1,
      "created_at": "2024-01-31T10:00:00.000Z",
      "updated_at": "2024-01-31T10:00:00.000Z"
    }
  ]
}
```

#### Get Task by ID
```http
GET /api/tasks/:id
Authorization: Bearer <token> (optional)
```

#### Create Task
```http
POST /api/tasks
Authorization: Bearer <token> (optional)
Content-Type: application/json

{
  "title": "New Task",
  "description": "Task description",
  "status": "pending"
}
```

#### Update Task
```http
PUT /api/tasks/:id
Authorization: Bearer <token> (optional)
Content-Type: application/json

{
  "title": "Updated Task",
  "status": "completed"
}
```

#### Delete Task
```http
DELETE /api/tasks/:id
Authorization: Bearer <token> (optional)
```

#### Get Task Statistics
```http
GET /api/tasks/stats
Authorization: Bearer <token> (optional)
```

**Response:**
```json
{
  "success": true,
  "data": {
    "total": "10",
    "pending": "3",
    "in_progress": "4",
    "completed": "3"
  }
}
```

## 🔒 Security Features

- **Password Hashing:** Passwords are hashed using bcryptjs with salt rounds
- **JWT Authentication:** Secure token-based authentication
- **Input Validation:** Server-side validation using express-validator
- **SQL Injection Protection:** Using parameterized queries with pg library
- **CORS:** Enabled for cross-origin requests
- **Error Handling:** Comprehensive error handling with appropriate status codes

## 📁 Project Structure

```
task-manager-app/
├── backend/
│   ├── config/
│   │   ├── database.js          # Database connection pool
│   │   └── initDb.js           # Database schema initialization
│   ├── controllers/
│   │   ├── authController.js   # Authentication logic
│   │   └── taskController.js   # Task CRUD operations
│   ├── middleware/
│   │   ├── auth.js             # JWT authentication middleware
│   │   └── validator.js        # Input validation middleware
│   ├── models/
│   │   ├── Task.js             # Task model
│   │   └── User.js             # User model
│   ├── routes/
│   │   ├── authRoutes.js       # Authentication routes
│   │   └── taskRoutes.js       # Task routes
│   ├── .env.example            # Environment variables template
│   ├── package.json            # Backend dependencies
│   └── server.js               # Express application entry point
├── frontend/
│   ├── index.html              # Main HTML file
│   ├── styles.css              # CSS styles
│   └── app.js                  # Frontend JavaScript
└── README.md                   # This file
```

## 🎨 Design Features

- **Modern UI:** Clean, professional interface with gradient accents
- **Responsive Layout:** Mobile-first design approach
- **Smooth Animations:** Subtle transitions and hover effects
- **Color-coded Status:** Visual distinction for different task statuses
- **Loading States:** Loading spinner for async operations
- **Toast Notifications:** User feedback for actions
- **Modal Dialogs:** Intuitive task creation and editing

## 🧪 Testing

The application includes validation and error handling:

### Manual Testing Checklist

**Authentication:**
- [ ] User registration with validation
- [ ] User login with credentials
- [ ] Logout functionality
- [ ] Protected routes require authentication

**Task Operations:**
- [ ] Create new tasks
- [ ] View all tasks
- [ ] Filter tasks by status
- [ ] Update existing tasks
- [ ] Delete tasks
- [ ] View task statistics

**UI/UX:**
- [ ] Responsive design on mobile
- [ ] Responsive design on tablet
- [ ] Responsive design on desktop
- [ ] Form validation feedback
- [ ] Error messages display correctly
- [ ] Success messages display correctly

## 🐛 Troubleshooting

### Database Connection Issues
```bash
# Check if PostgreSQL is running
sudo systemctl status postgresql

# Restart PostgreSQL
sudo systemctl restart postgresql

# Check database exists
psql -U postgres -l
```

### Port Already in Use
```bash
# Find process using port 3000
lsof -i :3000

# Kill the process
kill -9 <PID>
```

### CORS Issues
Ensure the backend CORS middleware is properly configured to allow requests from your frontend origin.

## 🚀 Deployment

### Backend Deployment (Example: Heroku)
```bash
# Add Heroku PostgreSQL addon
heroku addons:create heroku-postgresql:hobby-dev

# Set environment variables
heroku config:set JWT_SECRET=your_secret_key

# Deploy
git push heroku main

# Initialize database
heroku run node config/initDb.js
```

### Frontend Deployment (Example: Netlify, Vercel)
1. Update API_BASE_URL in `frontend/app.js` to your backend URL
2. Deploy the frontend folder to your hosting service

## 📝 License

This project is licensed under the MIT License.

## 👥 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📧 Contact

For questions or support, please open an issue in the repository.

---

**Built with ❤️ using Node.js, Express, PostgreSQL, and Vanilla JavaScript**
