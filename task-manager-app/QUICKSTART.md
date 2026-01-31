# Quick Start Guide

Get the Task Manager application up and running in 5 minutes!

## Prerequisites Checklist

- [ ] Node.js (v14+) installed → `node --version`
- [ ] PostgreSQL (v12+) installed → `psql --version`
- [ ] Git installed (optional) → `git --version`

## Step-by-Step Setup

### 1. Install Dependencies (2 minutes)

```bash
# Navigate to backend folder
cd backend

# Install Node.js packages
npm install
```

### 2. Configure Database (2 minutes)

```bash
# Create PostgreSQL database
createdb -p 5433 -U postgres task_manager

# Copy environment file
cp .env.example .env

# Edit .env file with your database password
# Use any text editor: nano, vim, or VS Code
notepad .env
```

**Update these lines in `.env`:**
```env
DB_PASSWORD=your_actual_postgres_password
JWT_SECRET=change_this_to_any_random_string
```

### 3. Initialize Database Schema (30 seconds)

```bash
# Still in backend folder
node config/initDb.js
```

**Expected output:**
```
Database connected successfully
Database schema initialized successfully
Database initialization complete
```

### 4. Start the Backend Server (30 seconds)

```bash
# Start the API server
npm start
```

**Expected output:**
```
Database connection successful
Server is running on port 3000
Environment: development
API URL: http://localhost:3000
```

**Keep this terminal open!**

### 5. Open the Frontend (30 seconds)

**Option A - Direct File Open:**
1. Open a new terminal
2. Navigate to frontend folder: `cd frontend`
3. Double-click `index.html` or open it in your browser

**Option B - Local Server (Recommended):**
```bash
# Open new terminal, navigate to frontend
cd frontend

# Start local server
npx http-server -p 8000
```

4. Visit: `http://localhost:8000`

## Verify Everything Works

### Test 1: Check API is Running
Open browser and visit: `http://localhost:3000/health`

You should see:
```json
{
  "success": true,
  "message": "Task Manager API is running",
  "timestamp": "2024-01-31T..."
}
```

### Test 2: Create Your First Task
1. Open the frontend in your browser
2. Click "Add Task" button
3. Fill in:
   - Title: "My First Task"
   - Description: "Testing the application"
   - Status: "Pending"
4. Click "Create Task"
5. You should see a success message and the task appears in the list!

### Test 3: Try Authentication (Optional)
1. Click "Register" button
2. Create an account:
   - Username: testuser
   - Email: test@example.com
   - Password: password123
3. After registration, you'll be automatically logged in
4. Now your tasks are linked to your account!

## Common Issues & Solutions

### Issue: "Database connection failed"
**Solution:**
- Check if PostgreSQL is running: `sudo systemctl status postgresql`
- Verify database exists: `psql -U postgres -l | grep task_manager`
- Check credentials in `.env` file

### Issue: "Port 3000 already in use"
**Solution:**
```bash
# Find what's using port 3000
lsof -i :3000

# Kill that process
kill -9 <PID>

# Or change port in .env
PORT=3001
```

### Issue: "Cannot connect to API from frontend"
**Solution:**
- Make sure backend is running (check terminal)
- Check if API responds: `curl http://localhost:3000/health`
- Verify `API_BASE_URL` in `frontend/app.js` matches your backend URL

### Issue: Frontend shows CORS error
**Solution:**
- Backend already has CORS enabled
- Make sure you're accessing frontend via `http://` not `file://`
- Use local server: `npx http-server -p 8000`

## Next Steps

✅ Application is running!

**What you can do now:**
1. Create, edit, and delete tasks
2. Filter tasks by status
3. View task statistics on the dashboard
4. Register an account to keep tasks private
5. Test the API using the examples in `API_TESTING.md`

**Explore the code:**
- Frontend: `frontend/` folder
- Backend API: `backend/` folder
- Database models: `backend/models/`
- API routes: `backend/routes/`

## Development Tips

### Auto-reload Backend on Changes
```bash
npm install -g nodemon
cd backend
nodemon server.js
```

### View Database Contents
```bash
psql -U postgres -d task_manager

# List tables
\dt

# View tasks
SELECT * FROM tasks;

# View users
SELECT id, username, email FROM users;

# Exit
\q
```

### Reset Database
```bash
# Drop and recreate database
dropdb task_manager
createdb task_manager
node config/initDb.js
```

## Architecture Overview

```
┌─────────────┐         ┌─────────────┐         ┌──────────────┐
│   Frontend  │ ──HTTP─→│   Backend   │ ──SQL─→ │  PostgreSQL  │
│  HTML/CSS/  │ ←─JSON──│   Express   │ ←───────│   Database   │
│     JS      │         │     API     │         │              │
└─────────────┘         └─────────────┘         └──────────────┘
     :8000                  :3000                   :5432
```

## Need Help?

1. Check `README.md` for detailed documentation
2. Review `API_TESTING.md` for API examples
3. Look at browser console for frontend errors (F12)
4. Check backend terminal for server errors
5. Verify PostgreSQL logs: `tail -f /var/log/postgresql/postgresql-*.log`

---

