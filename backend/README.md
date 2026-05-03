# Heritage Stay Bookings - Backend

Node.js/Express backend for Heritage Stay Bookings with MongoDB authentication system.

## Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- MongoDB Atlas account (for the cloud database)

### Installation

1. **Install Dependencies**
   ```bash
   cd backend
   npm install
   ```

2. **Environment Configuration**
   The `.env` file is already created with the following configuration:
   ```
   MONGODB_URI=mongodb+srv://Admin:22B21A4276@cluster0.13gzs.mongodb.net/heritage-stay
   JWT_SECRET=your_super_secret_jwt_key_change_in_production
   JWT_EXPIRE=7d
   RESET_PASSWORD_EXPIRE=1h
   NODE_ENV=development
   PORT=5000
   FRONTEND_URL=http://localhost:5173
   ```

3. **Update Environment Variables (Production)**
   - Change `JWT_SECRET` to a strong, random string for production
   - Update `FRONTEND_URL` to your production domain when deploying
   - Store `.env` file securely and never commit it to version control

### Running the Backend

**Development Mode** (with auto-reload):
```bash
npm run dev
```

**Production Build**:
```bash
npm run build
npm start
```

The backend will start on `http://localhost:5000`

## API Endpoints

### Authentication Routes

#### Register a New User
```
POST /api/auth/register
Content-Type: application/json

{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "securePassword123",
  "confirmPassword": "securePassword123"
}

Response:
{
  "success": true,
  "message": "User registered successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "username": "john_doe",
    "email": "john@example.com"
  }
}
```

#### Login
```
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "securePassword123"
}

Response:
{
  "success": true,
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "username": "john_doe",
    "email": "john@example.com"
  }
}
```

#### Forgot Password
```
POST /api/auth/forgot-password
Content-Type: application/json

{
  "email": "john@example.com"
}

Response:
{
  "success": true,
  "message": "Password reset email would be sent (email service not configured)",
  "resetToken": "a1b2c3d4e5f6g7h8..."
}
```

#### Reset Password
```
POST /api/auth/reset-password
Content-Type: application/json

{
  "token": "a1b2c3d4e5f6g7h8...",
  "password": "newPassword123",
  "confirmPassword": "newPassword123"
}

Response:
{
  "success": true,
  "message": "Password reset successful"
}
```

#### Get Current User (Protected Route)
```
GET /api/auth/me
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

Response:
{
  "success": true,
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "username": "john_doe",
    "email": "john@example.com"
  }
}
```

#### Health Check
```
GET /api/health

Response:
{
  "message": "Backend is running"
}
```

## Authentication Flow

1. **User Registration**
   - User submits username, email, password
   - Backend validates input, hashes password, stores user in MongoDB
   - JWT token generated and returned
   - Token stored in browser localStorage

2. **User Login**
   - User submits email and password
   - Backend validates credentials
   - JWT token generated and returned
   - Frontend stores token for authenticated requests

3. **Authenticated Requests**
   - Frontend includes token in `Authorization: Bearer <token>` header
   - Backend middleware verifies token
   - Request granted if token is valid

4. **Password Reset**
   - User requests password reset with email
   - Backend generates secure reset token
   - Reset token sent via email (not configured in development)
   - User clicks email link with token
   - User submits new password with token
   - Backend verifies token and updates password

## Database Schema

### User Collection
```typescript
{
  _id: ObjectId,
  username: String (unique, min 3 chars),
  email: String (unique, valid email),
  password: String (hashed with bcryptjs),
  resetPasswordToken: String (optional, for password reset),
  resetPasswordExpiry: Date (optional, expires in 1 hour),
  createdAt: Date (auto-generated),
  updatedAt: Date (auto-generated)
}
```

## Error Handling

All endpoints return appropriate HTTP status codes:

- `200` - Success
- `201` - Created (registration)
- `400` - Bad Request (validation errors)
- `401` - Unauthorized (invalid token, wrong credentials)
- `404` - Not Found
- `500` - Server Error

Error Response Format:
```json
{
  "success": false,
  "message": "Error description"
}
```

## Security Best Practices

1. **Password Security**
   - Passwords are hashed using bcryptjs with salt rounds of 10
   - Passwords are never returned in responses
   - Minimum 6 character requirement

2. **JWT Security**
   - Tokens expire after configured duration (default 7 days)
   - Tokens should be stored in httpOnly cookies for production
   - Currently using localStorage (suitable for development)

3. **CORS**
   - Restricted to frontend URL (http://localhost:5173 in development)
   - Update for production domains

4. **Database Connection**
   - Uses MongoDB Atlas with connection string
   - Credentials stored in environment variables (never in code)

## Email Configuration (Future)

To enable email notifications for password reset:

1. Install and configure Nodemailer
2. Add email provider credentials to `.env`:
   ```
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=your-email@gmail.com
   SMTP_PASS=your-app-password
   ```
3. Implement email sending function in `/api/auth/forgot-password`

## Troubleshooting

### MongoDB Connection Failed
- Check `MONGODB_URI` in `.env` file
- Verify MongoDB Atlas IP whitelist includes your machine
- Check username and password are correct

### JWT Secret Not Set
- Ensure `.env` file exists in backend root directory
- Set `JWT_SECRET` to a strong random string

### CORS Errors
- Verify frontend URL in CORS config matches your dev server (`http://localhost:5173`)
- Check that frontend `.env.local` has correct `VITE_API_URL`

### Port Already in Use
- Change `PORT` in `.env` file (e.g., `PORT=5001`)
- Or kill existing process on port 5000

## Testing with Thunder Client or Postman

1. Import the endpoints above into Thunder Client or Postman
2. Test Registration endpoint first (create a user)
3. Test Login endpoint (get JWT token)
4. Add token to Authorization header for protected endpoints
5. Test other endpoints

## Deployment

### Heroku Deployment
1. Create Heroku app: `heroku create heritage-stay-backend`
2. Set environment variables: `heroku config:set JWT_SECRET=your_secret`
3. Deploy: `git push heroku main`

### Environment Variables for Production
- `NODE_ENV=production`
- `JWT_SECRET` - Strong random string
- `MONGODB_URI` - Production database URI (consider separate instance)
- `FRONTEND_URL` - Your production frontend URL
- Consider using httpOnly cookies for token storage

## Next Steps

1. **Connect to Frontend**
   - Frontend is already configured to use `http://localhost:5000` in development
   - Login/Register pages are ready to use

2. **Extend Authentication**
   - Add user profile endpoints
   - Implement token refresh mechanism
   - Add role-based access control

3. **Add Booking System**
   - Create Booking model and routes
   - Add user_id references for bookings
   - Protect booking routes with authentication

4. **Email Configuration**
   - Configure SMTP credentials
   - Implement actual email sending for password reset

## Support

For issues or questions:
1. Check `.env` configuration
2. Review backend logs for error messages
3. Verify MongoDB connection
4. Check frontend `.env.local` for correct API URL
