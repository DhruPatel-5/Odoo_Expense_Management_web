# Expense Management App - Quick Setup Guide

## Prerequisites

Before running the application, make sure you have the following installed:

- **Node.js** (v14 or higher) - [Download here](https://nodejs.org/)
- **MongoDB** (v4.4 or higher) - [Download here](https://www.mongodb.com/try/download/community)
- **Git** (optional) - [Download here](https://git-scm.com/)

## Quick Start

### Option 1: Using the startup script (Recommended)

**For Windows:**
```bash
start.bat
```

**For macOS/Linux:**
```bash
./start.sh
```

### Option 2: Manual setup

1. **Install dependencies:**
   ```bash
   # Install backend dependencies
   npm install
   
   # Install frontend dependencies
   cd client
   npm install
   cd ..
   ```

2. **Set up environment variables:**
   Create a `.env` file in the root directory:
   ```env
   NODE_ENV=development
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/expense-manager
   JWT_SECRET=your_jwt_secret_key_here_change_in_production
   JWT_EXPIRE=7d
   ```

3. **Start MongoDB:**
   - **Windows:** Start MongoDB service or run `mongod`
   - **macOS:** `brew services start mongodb-community`
   - **Linux:** `sudo systemctl start mongod`

4. **Start the application:**
   ```bash
   # Start both backend and frontend
   npm run dev-all
   
   # Or start them separately:
   # Backend: npm run dev
   # Frontend: npm run client
   ```

## Access the Application

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:5000

## Demo Credentials

You can use these demo credentials to test the application:
- **Email:** demo@example.com
- **Password:** demo123

## Features Overview

### 🔐 Authentication
- User registration and login
- JWT-based authentication
- Profile management

### 📊 Dashboard
- Financial overview
- Interactive charts
- Recent transactions

### 💰 Transactions
- Add/edit/delete transactions
- Income, expense, and transfer types
- Category and account management

### 📈 Analytics
- Spending patterns
- Budget suggestions
- Visual analytics

### 📤 Export
- Excel and PDF exports
- Financial reports
- Balance sheets

## Troubleshooting

### Common Issues

1. **MongoDB connection error:**
   - Ensure MongoDB is running
   - Check the connection string in `.env`

2. **Port already in use:**
   - Change the PORT in `.env` file
   - Kill processes using the ports

3. **Dependencies installation fails:**
   - Clear npm cache: `npm cache clean --force`
   - Delete `node_modules` and reinstall

4. **Build errors:**
   - Ensure Node.js version is 14 or higher
   - Check for any missing dependencies

### Getting Help

If you encounter any issues:
1. Check the console for error messages
2. Ensure all prerequisites are installed
3. Verify MongoDB is running
4. Check the `.env` file configuration

## Development

### Project Structure
```
expense-management-app/
├── client/          # React frontend
├── models/          # MongoDB models
├── routes/          # API routes
├── middleware/      # Express middleware
├── server.js        # Main server file
└── package.json     # Backend dependencies
```

### Available Scripts

**Backend:**
- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon

**Frontend:**
- `npm run client` - Start React development server
- `npm run build` - Build for production

**Full Stack:**
- `npm run dev-all` - Start both backend and frontend
- `npm run install-all` - Install all dependencies

## Production Deployment

1. **Build the frontend:**
   ```bash
   cd client
   npm run build
   cd ..
   ```

2. **Set production environment variables:**
   ```env
   NODE_ENV=production
   PORT=5000
   MONGODB_URI=your_production_mongodb_uri
   JWT_SECRET=your_secure_jwt_secret
   ```

3. **Start the production server:**
   ```bash
   npm start
   ```

## Security Notes

- Change the JWT_SECRET in production
- Use environment variables for sensitive data
- Enable HTTPS in production
- Implement rate limiting
- Use a secure MongoDB connection

## License

This project is licensed under the MIT License.
