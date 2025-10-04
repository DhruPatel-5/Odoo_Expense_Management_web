# Expense Management Web Application

A comprehensive expense management web application built with React.js, Node.js, Express.js, and MongoDB. Track your income, expenses, and transfers with detailed analytics and reporting features.

## Features

### 🔐 Authentication & User Management
- User registration and login
- JWT-based authentication
- Profile management (name, email, password)
- Theme selection (light/dark mode)
- Currency selection (USD, INR, EUR, GBP, CAD, AUD, JPY, CNY)

### 📊 Dashboard
- Financial summary with income, expenses, and balance
- Interactive charts and graphs
- Recent transactions overview
- Monthly trends visualization

### 💰 Transactions
- Add, edit, and delete transactions
- Support for Income, Expense, and Transfer types
- Customizable categories and accounts
- Date-based filtering and search
- Pagination for large datasets

### 📈 Analytics & Planning
- Visual analytics with pie charts and bar charts
- Category-wise expense breakdown
- Monthly income vs expense trends
- Budget suggestions based on spending patterns
- Spending patterns by day and hour
- Account balance tracking

### 📤 Export & Download
- Export transactions to Excel and PDF
- Generate balance sheets
- Create comprehensive financial reports
- Download data for external analysis

### 🎨 Design
- Responsive design for desktop and mobile
- Modern, clean UI with Tailwind CSS
- Dark/light theme support
- Intuitive navigation and user experience

## Technology Stack

### Frontend
- **React.js** - UI framework
- **React Router** - Client-side routing
- **Tailwind CSS** - Styling framework
- **Recharts** - Chart library
- **React Hook Form** - Form management
- **Axios** - HTTP client
- **React Hot Toast** - Notifications
- **Lucide React** - Icons

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication
- **Bcryptjs** - Password hashing
- **Express Validator** - Input validation
- **ExcelJS** - Excel file generation
- **Puppeteer** - PDF generation

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

### Backend Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Environment Configuration:**
   Create a `.env` file in the root directory:
   ```env
   NODE_ENV=development
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/expense-manager
   JWT_SECRET=your_jwt_secret_key_here_change_in_production
   JWT_EXPIRE=7d
   ```

3. **Start MongoDB:**
   ```bash
   # Using MongoDB service
   sudo systemctl start mongod
   
   # Or using Docker
   docker run -d -p 27017:27017 --name mongodb mongo:latest
   ```

4. **Start the backend server:**
   ```bash
   npm run dev
   ```

### Frontend Setup

1. **Navigate to client directory:**
   ```bash
   cd client
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm start
   ```

### Full Stack Development

To run both frontend and backend simultaneously:

```bash
# From root directory
npm run dev-all
```

## Project Structure

```
expense-management-app/
├── client/                 # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/     # React components
│   │   │   ├── Auth/       # Authentication components
│   │   │   ├── Dashboard/  # Dashboard components
│   │   │   ├── Transactions/ # Transaction management
│   │   │   ├── Analytics/  # Analytics and charts
│   │   │   ├── Profile/    # User profile management
│   │   │   ├── Layout/     # Layout components
│   │   │   └── UI/         # Reusable UI components
│   │   ├── contexts/       # React contexts
│   │   ├── utils/          # Utility functions
│   │   └── index.js
│   ├── package.json
│   └── tailwind.config.js
├── models/                 # MongoDB models
├── routes/                 # API routes
├── middleware/             # Express middleware
├── server.js              # Main server file
├── package.json
└── README.md
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Users
- `PUT /api/users/profile` - Update user profile
- `PUT /api/users/password` - Update password
- `POST /api/users/categories` - Add category
- `DELETE /api/users/categories/:id` - Delete category
- `POST /api/users/accounts` - Add account
- `DELETE /api/users/accounts/:id` - Delete account

### Transactions
- `GET /api/transactions` - Get transactions
- `POST /api/transactions` - Create transaction
- `PUT /api/transactions/:id` - Update transaction
- `DELETE /api/transactions/:id` - Delete transaction
- `GET /api/transactions/summary/current-month` - Get monthly summary
- `GET /api/transactions/recent` - Get recent transactions

### Analytics
- `GET /api/analytics/summary` - Get financial summary
- `GET /api/analytics/category-breakdown` - Get category breakdown
- `GET /api/analytics/monthly-trends` - Get monthly trends
- `GET /api/analytics/account-balance` - Get account balances
- `GET /api/analytics/budget-suggestions` - Get budget suggestions
- `GET /api/analytics/spending-patterns` - Get spending patterns

### Export
- `GET /api/export/transactions/excel` - Export transactions to Excel
- `GET /api/export/transactions/pdf` - Export transactions to PDF
- `GET /api/export/balance-sheet/excel` - Export balance sheet
- `GET /api/export/reports/pdf` - Export financial report

## Usage

### Getting Started

1. **Register a new account** or use demo credentials:
   - Email: `demo@example.com`
   - Password: `demo123`

2. **Explore the Dashboard** to see your financial overview

3. **Add Transactions** to start tracking your income and expenses

4. **View Analytics** to understand your spending patterns

5. **Export Data** for external analysis or record keeping

### Key Features

- **Transaction Management**: Add income, expenses, and transfers with detailed categorization
- **Visual Analytics**: Interactive charts showing spending patterns and trends
- **Budget Planning**: AI-powered suggestions based on your spending history
- **Multi-Currency Support**: Track expenses in different currencies
- **Export Capabilities**: Generate Excel and PDF reports
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## Development

### Adding New Features

1. **Backend**: Add new routes in the `routes/` directory
2. **Frontend**: Create new components in `client/src/components/`
3. **Database**: Update models in the `models/` directory
4. **Styling**: Use Tailwind CSS classes for consistent styling

### Code Style

- Use ESLint and Prettier for code formatting
- Follow React best practices
- Use functional components with hooks
- Implement proper error handling
- Add loading states for better UX

## Deployment

### Backend Deployment

1. **Set environment variables** for production
2. **Build the application**:
   ```bash
   npm run build
   ```
3. **Deploy to your preferred platform** (Heroku, AWS, DigitalOcean, etc.)

### Frontend Deployment

1. **Build the React app**:
   ```bash
   cd client
   npm run build
   ```
2. **Deploy the build folder** to your hosting service

### Environment Variables

Production environment variables:
```env
NODE_ENV=production
PORT=5000
MONGODB_URI=your_production_mongodb_uri
JWT_SECRET=your_secure_jwt_secret
JWT_EXPIRE=7d
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions, please open an issue in the GitHub repository.

## Future Enhancements

- [ ] Recurring transactions
- [ ] Budget tracking and alerts
- [ ] Multi-user support
- [ ] Mobile app
- [ ] Bank account integration
- [ ] Investment tracking
- [ ] Tax reporting features
- [ ] Advanced analytics and insights
