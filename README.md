# Expense Management System

A full-stack expense management system built with Spring Boot (backend) and React + TypeScript (frontend).

## 🚀 Features

- **User Authentication & Authorization** - JWT-based authentication with role-based access control
- **Corporate Card Management** - Issue and manage corporate credit cards
- **Expense Submission** - Submit out-of-pocket expenses with approval workflow
- **Receipt Upload** - Upload and process receipt images with OCR capabilities
- **Invoice Processing** - Create and approve invoices
- **Real-time Dashboard** - Comprehensive dashboard with expense analytics
- **Modern UI** - Beautiful, responsive interface with dark/light themes

## 🏗️ Architecture

### Backend (Spring Boot)
- **Framework**: Spring Boot 3.2.0
- **Language**: Java 17
- **Database**: MySQL 8.0
- **Security**: Spring Security with JWT
- **ORM**: Hibernate/JPA
- **Build Tool**: Maven

### Frontend (React + TypeScript)
- **Framework**: React 18
- **Language**: TypeScript
- **Build Tool**: Vite
- **Styling**: Custom CSS with modern design system
- **HTTP Client**: Axios
- **State Management**: React Hooks

## 📁 Project Structure

```
expense-management-system/
├── .gitignore                 # Root-level gitignore
├── backend/                   # Spring Boot backend
│   ├── .gitignore            # Backend-specific gitignore
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/example/expenses/
│   │   │   │   ├── controller/    # REST controllers
│   │   │   │   ├── model/         # JPA entities
│   │   │   │   ├── repository/    # Data repositories
│   │   │   │   ├── service/       # Business logic
│   │   │   │   ├── security/      # Security configuration
│   │   │   │   └── config/        # Application configuration
│   │   │   └── resources/
│   │   │       └── application.properties
│   │   └── test/             # Unit tests
│   ├── pom.xml               # Maven configuration
│   └── uploads/              # File upload directory
└── frontend/                 # React frontend
    ├── .gitignore            # Frontend-specific gitignore
    ├── public/               # Static assets
    ├── src/
    │   ├── components/       # React components
    │   ├── services/         # API services
    │   └── App.css           # Global styles
    ├── package.json          # NPM configuration
    ├── vite.config.ts        # Vite configuration
    └── index.html            # HTML template
```

## 🛠️ Setup & Installation

### Prerequisites
- Java 17 or higher
- Node.js 16 or higher
- MySQL 8.0 or higher
- Maven 3.6 or higher

### Backend Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd expense-management-system
   ```

2. **Database Setup**
   ```sql
   CREATE DATABASE expenses_db;
   ```

3. **Backend Configuration**
   - Navigate to `backend/src/main/resources/application.properties`
   - Update database credentials if needed
   - JWT secret is already configured

4. **Run Backend**
   ```bash
   cd backend
   mvn spring-boot:run
   ```
   Backend will start on `http://localhost:8080`

### Frontend Setup

1. **Install Dependencies**
   ```bash
   cd frontend
   npm install
   ```

2. **Run Frontend**
   ```bash
   npm run dev
   ```
   Frontend will start on `http://localhost:5173`

## 🔐 Authentication

The system supports three user roles:
- **EMPLOYEE**: Can submit expenses and upload receipts
- **MANAGER**: Can approve expenses and manage team
- **ADMIN**: Full system access

### Default Users
Create users through the registration form or directly in the database.

## 📊 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration

### Cards
- `POST /api/cards/issue` - Issue corporate card
- `GET /api/cards/user/{userId}` - Get user cards

### Expenses
- `POST /api/expenses` - Submit expense
- `GET /api/expenses/user/{userId}` - Get user expenses
- `PUT /api/expenses/{id}/approve` - Approve expense

### Receipts
- `POST /api/receipts/upload` - Upload receipt
- `GET /api/receipts/user/{userId}` - Get user receipts

### Invoices
- `POST /api/invoices` - Create invoice
- `GET /api/invoices` - Get all invoices
- `PUT /api/invoices/{id}/approve` - Approve invoice

## 🎨 UI Features

- **Modern Design System**: Consistent colors, typography, and spacing
- **Responsive Layout**: Works on desktop, tablet, and mobile
- **Card-based Interface**: Clean, organized component structure
- **Status Indicators**: Color-coded badges for different states
- **Loading States**: Visual feedback during API calls
- **Form Validation**: Client-side validation with error messages

## 🔧 Development

### Running Tests
```bash
# Backend tests
cd backend
mvn test

# Frontend tests
cd frontend
npm test
```

### Building for Production
```bash
# Backend
cd backend
mvn clean package

# Frontend
cd frontend
npm run build
```

## 🚀 Deployment

### Backend Deployment
```bash
java -jar backend/target/expenses-management-system-0.0.1-SNAPSHOT.jar
```

### Frontend Deployment
```bash
cd frontend
npm run build
# Serve the dist/ directory with any static server
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 📞 Support

For support and questions, please open an issue in the repository.

---

**Built with ❤️ using Spring Boot and React**