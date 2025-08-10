# 🚀 ShortenIt - Advanced URL Shortener with Authentication

A modern, full-featured URL shortening service built with Node.js, Express, and beautiful UI design. Features user authentication, analytics, QR code generation, and a comprehensive dashboard.

![ShortenIt](https://img.shields.io/badge/ShortenIt-URL%20Shortener-blue)
![Node.js](https://img.shields.io/badge/Node.js-18+-green)
![Express](https://img.shields.io/badge/Express-4.18+-orange)
![Authentication](https://img.shields.io/badge/Authentication-JWT-red)

## ✨ Features

### 🔐 **Authentication System**
- **User Registration & Login** - Secure JWT-based authentication
- **Password Security** - bcrypt hashing with strength validation
- **Session Management** - Automatic token refresh and logout
- **Protected Routes** - Secure access to user-specific data

### 🎨 **Modern UI/UX**
- **Responsive Design** - Works perfectly on all devices
- **Glass Morphism** - Beautiful gradient backgrounds with blur effects
- **Real-time Validation** - Instant form feedback and password strength
- **Social Login** - Google and Twitter integration ready
- **Dark/Light Themes** - Elegant color schemes

### 🔗 **URL Management**
- **Smart Shortening** - Custom short codes with collision detection
- **Bulk Operations** - Select multiple URLs for batch actions
- **Advanced Filtering** - Filter by status, date, and search terms
- **QR Code Generation** - Instant QR codes for easy sharing
- **Analytics Dashboard** - Detailed click tracking and insights

### 📊 **Analytics & Insights**
- **Click Tracking** - Monitor URL performance in real-time
- **Geographic Data** - Track visitor locations (IP-based)
- **Device Analytics** - Browser and device information
- **Time-based Reports** - Daily, weekly, monthly statistics
- **Export Capabilities** - Download analytics data

### 🛡️ **Security Features**
- **Rate Limiting** - Prevent abuse and spam
- **Input Validation** - Comprehensive form validation
- **XSS Protection** - Secure against cross-site scripting
- **CSRF Protection** - Cross-site request forgery prevention
- **Secure Headers** - Helmet.js security middleware

## 🚀 Quick Start

### Prerequisites
- **Node.js** (v14 or higher)
- **npm** or **yarn**
- **Git**

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/VishalNandy17/URL_SHORTNER.git
   cd URL_SHORTNER
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the server**
   ```bash
   npm start
   ```

4. **Access the application**
   - **Landing Page**: http://localhost:3000
   - **Login**: http://localhost:3000/login
   - **Signup**: http://localhost:3000/signup
   - **Dashboard**: http://localhost:3000/dashboard

## 📁 Project Structure

```
URL_SHORTNER/
├── 📄 server.js              # Main server file
├── 📄 package.json           # Dependencies and scripts
├── 📄 README.md              # Project documentation
├── 📄 .gitignore             # Git ignore rules
├── 🌐 index.html             # Landing page
├── 🔐 login.html             # Login page
├── 📝 signup.html            # Signup page
├── 📊 dashboard.html         # Main dashboard
├── 📁 data/                  # Data storage (auto-created)
│   ├── users.json           # User accounts
│   ├── urls.json            # Shortened URLs
│   └── analytics.json       # Click analytics
└── 📁 node_modules/         # Dependencies (auto-created)
```

## 🔧 Configuration

### Environment Variables
Create a `.env` file in the root directory:

```env
PORT=3000
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
NODE_ENV=development
```

### Database Configuration
The application uses JSON file storage by default. For production, consider:
- **MongoDB** - For scalable user management
- **PostgreSQL** - For complex analytics
- **Redis** - For caching and session storage

## 📚 API Documentation

### Authentication Endpoints

#### POST `/api/auth/signup`
Create a new user account.

**Request Body:**
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "password": "securePassword123"
}
```

**Response:**
```json
{
  "message": "User created successfully",
  "token": "jwt_token_here",
  "user": {
    "id": 1234567890,
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "createdAt": "2024-01-15 10:30:00"
  }
}
```

#### POST `/api/auth/login`
Authenticate existing user.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "securePassword123"
}
```

**Response:**
```json
{
  "message": "Login successful",
  "token": "jwt_token_here",
  "user": {
    "id": 1234567890,
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com"
  }
}
```

### URL Management Endpoints

#### POST `/api/urls`
Create a new shortened URL.

**Headers:**
```
Authorization: Bearer <jwt_token>
```

**Request Body:**
```json
{
  "originalUrl": "https://example.com/very-long-url",
  "title": "My Website",
  "tags": ["website", "personal"]
}
```

#### GET `/api/urls`
Get all URLs for the authenticated user.

**Headers:**
```
Authorization: Bearer <jwt_token>
```

**Query Parameters:**
- `search` - Search term for filtering
- `sortBy` - Field to sort by (clicks, created_at, etc.)
- `sortOrder` - Sort order (asc/desc)
- `filter` - Filter by status (all, archived, active)

#### GET `/api/urls/:id/analytics`
Get analytics for a specific URL.

**Headers:**
```
Authorization: Bearer <jwt_token>
```

**Query Parameters:**
- `period` - Number of days for analytics (default: 30)

#### GET `/api/urls/:id/qr`
Generate QR code for a URL.

**Headers:**
```
Authorization: Bearer <jwt_token>
```

#### PATCH `/api/urls/:id/archive`
Archive or unarchive a URL.

**Headers:**
```
Authorization: Bearer <jwt_token>
```

**Request Body:**
```json
{
  "isArchived": true
}
```

#### DELETE `/api/urls/:id`
Soft delete a URL.

**Headers:**
```
Authorization: Bearer <jwt_token>
```

### Public Endpoints

#### GET `/:shortCode`
Redirect to original URL (public access).

#### GET `/api/stats`
Get public statistics (no authentication required).

## 🎯 Usage Examples

### Creating a Short URL
```javascript
const response = await fetch('/api/urls', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify({
    originalUrl: 'https://example.com/very-long-url',
    title: 'My Website'
  })
});

const shortUrl = await response.json();
console.log(shortUrl.shortUrl); // http://localhost:3000/abc123
```

### Getting Analytics
```javascript
const response = await fetch('/api/urls/123/analytics?period=7', {
  headers: {
    'Authorization': `Bearer ${token}`
  }
});

const analytics = await response.json();
console.log(analytics); // Array of daily click data
```

## 🔒 Security Considerations

### Password Requirements
- Minimum 6 characters
- Recommended: uppercase, lowercase, numbers, symbols
- Real-time strength validation

### JWT Token Security
- 24-hour expiration
- Secure secret key (change in production)
- Automatic logout on expiration

### Data Protection
- Passwords hashed with bcrypt
- Input sanitization
- XSS and CSRF protection
- Rate limiting on sensitive endpoints

## 🚀 Deployment

### Heroku Deployment
1. **Create Heroku app**
   ```bash
   heroku create your-app-name
   ```

2. **Set environment variables**
   ```bash
   heroku config:set JWT_SECRET=your-production-secret
   heroku config:set NODE_ENV=production
   ```

3. **Deploy**
   ```bash
   git push heroku main
   ```

### Docker Deployment
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

### Vercel Deployment
1. **Connect GitHub repository**
2. **Set environment variables**
3. **Deploy automatically**

## 🤝 Contributing

1. **Fork the repository**
2. **Create feature branch**
   ```bash
   git checkout -b feature/amazing-feature
   ```
3. **Commit changes**
   ```bash
   git commit -m 'Add amazing feature'
   ```
4. **Push to branch**
   ```bash
   git push origin feature/amazing-feature
   ```
5. **Open Pull Request**

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Express.js** - Web framework
- **Tailwind CSS** - Styling framework
- **Chart.js** - Analytics visualization
- **QRCode** - QR code generation
- **bcryptjs** - Password hashing
- **jsonwebtoken** - JWT authentication

## 📞 Support

- **Issues**: [GitHub Issues](https://github.com/VishalNandy17/URL_SHORTNER/issues)
- **Email**: support@shortenit.com
- **Documentation**: [Wiki](https://github.com/VishalNandy17/URL_SHORTNER/wiki)

---

**Made with ❤️ by [Vishal Nandy](https://github.com/VishalNandy17)**

⭐ **Star this repository if you found it helpful!** 