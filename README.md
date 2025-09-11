User Management Service
A scalable and secure User Management Service built with Node.js, Express, and MongoDB.

Features
User registration and login with JWT authentication
Password reset via email
Role-based access control (learner, instructor, admin)
Secure password hashing with bcrypt
Input validation and sanitization
Centralized error handling and logging
Environment configuration
Getting Started
Prerequisites
Node.js (v16+ recommended)
MongoDB instance or cluster
Installation
Clone the repository:
git clone https://github.com/yourusername/user-management-service.git
cd user-management-service
Install dependencies:
npm install
Create a
.env
file in the root directory with the required environment variables (see below).

Start the server:

npm start
The server will run on the port specified in
.env
or default to 3000.

Running in Development
npm run dev
This uses
nodemon
for automatic restarts on file changes.

Testing
Tests can be run with:

npm test
Environment Variables
Create a
.env
file with the following variables:

# MongoDB connection URI
MONGODB_URI=mongodb+srv://username:password@cluster0.mongodb.net/dbname

# JWT secret key
JWT_SECRET=your_jwt_secret_key

# CORS allowed origin
CORS_ORIGIN=http://localhost:3000

# Server port
PORT=3000

# Frontend URL for password reset links
FRONTEND_URL=http://localhost:3000

# Email SMTP configuration
EMAIL_HOST=smtp.example.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your_email@example.com
EMAIL_PASS=your_email_password
EMAIL_FROM="Learning Platform <no-reply@example.com>"
Project Structure
src/config/
- Configuration files
src/models/
- Mongoose models
src/services/
- Business logic
src/controllers/
- Request handlers
src/routes/
- API routes
src/middlewares/
- Express middlewares
src/utils/
- Utility modules
src/app.js
- Express app setup
src/server.js
- Server entry point
Contributing
Contributions are welcome! Please open issues or pull requests.

License
This project is licensed under the MIT License.

README.md
This README provides an overview, setup instructions, environment variables info, and project structure for the User Management Service.

