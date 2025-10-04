@echo off
echo 🚀 Starting Expense Management Application...

REM Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Node.js is not installed. Please install Node.js first.
    pause
    exit /b 1
)

REM Install backend dependencies
echo 📦 Installing backend dependencies...
call npm install

REM Install frontend dependencies
echo 📦 Installing frontend dependencies...
cd client
call npm install
cd ..

REM Create .env file if it doesn't exist
if not exist .env (
    echo 📝 Creating .env file...
    (
        echo NODE_ENV=development
        echo PORT=5000
        echo MONGODB_URI=mongodb://localhost:27017/expense-manager
        echo JWT_SECRET=your_jwt_secret_key_here_change_in_production
        echo JWT_EXPIRE=7d
    ) > .env
    echo ✅ .env file created. Please update JWT_SECRET for production.
)

REM Start the application
echo 🎯 Starting the application...
echo Backend will run on http://localhost:5000
echo Frontend will run on http://localhost:3000
echo.
echo Press Ctrl+C to stop the application
echo.

REM Start both backend and frontend
call npm run dev-all
