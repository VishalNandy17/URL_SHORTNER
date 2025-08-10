const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const { nanoid } = require('nanoid');
const QRCode = require('qrcode');
const moment = require('moment');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Serve static files
app.use(express.static(path.join(__dirname)));

// Data storage files
const DATA_DIR = path.join(__dirname, 'data');
const URLS_FILE = path.join(DATA_DIR, 'urls.json');
const ANALYTICS_FILE = path.join(DATA_DIR, 'analytics.json');
const USERS_FILE = path.join(DATA_DIR, 'users.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Initialize data files if they don't exist
if (!fs.existsSync(URLS_FILE)) {
  fs.writeFileSync(URLS_FILE, JSON.stringify([]));
}
if (!fs.existsSync(ANALYTICS_FILE)) {
  fs.writeFileSync(ANALYTICS_FILE, JSON.stringify([]));
}
if (!fs.existsSync(USERS_FILE)) {
  fs.writeFileSync(USERS_FILE, JSON.stringify([]));
}

// Helper functions for data storage
function readUrls() {
  try {
    const data = fs.readFileSync(URLS_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading URLs:', error);
    return [];
  }
}

function writeUrls(urls) {
  try {
    fs.writeFileSync(URLS_FILE, JSON.stringify(urls, null, 2));
  } catch (error) {
    console.error('Error writing URLs:', error);
  }
}

function readAnalytics() {
  try {
    const data = fs.readFileSync(ANALYTICS_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading analytics:', error);
    return [];
  }
}

function writeAnalytics(analytics) {
  try {
    fs.writeFileSync(ANALYTICS_FILE, JSON.stringify(analytics, null, 2));
  } catch (error) {
    console.error('Error writing analytics:', error);
  }
}

function readUsers() {
  try {
    const data = fs.readFileSync(USERS_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading users:', error);
    return [];
  }
}

function writeUsers(users) {
  try {
    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
  } catch (error) {
    console.error('Error writing users:', error);
  }
}

// Helper function to generate short code
function generateShortCode() {
  return nanoid(6);
}

// Helper function to validate URL
function isValidUrl(string) {
  try {
    new URL(string);
    return true;
  } catch (_) {
    return false;
  }
}

// Authentication middleware
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
}

// API Routes

// Authentication routes
app.post('/api/auth/signup', async (req, res) => {
  try {
    const { firstName, lastName, email, password } = req.body;

    // Validate input
    if (!firstName || !lastName || !email || !password) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long' });
    }

    // Check if user already exists
    const users = readUsers();
    const existingUser = users.find(user => user.email === email);
    if (existingUser) {
      return res.status(400).json({ error: 'User with this email already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new user
    const newUser = {
      id: Date.now(),
      firstName,
      lastName,
      email,
      password: hashedPassword,
      createdAt: moment().format('YYYY-MM-DD HH:mm:ss')
    };

    users.push(newUser);
    writeUsers(users);

    // Generate JWT token
    const token = jwt.sign(
      { userId: newUser.id, email: newUser.email },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    // Remove password from response
    const { password: _, ...userWithoutPassword } = newUser;

    res.status(201).json({
      message: 'User created successfully',
      token,
      user: userWithoutPassword
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Find user
    const users = readUsers();
    const user = users.find(user => user.email === email);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Check password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id, email: user.email },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    // Remove password from response
    const { password: _, ...userWithoutPassword } = user;

    res.json({
      message: 'Login successful',
      token,
      user: userWithoutPassword
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create new short URL
app.post('/api/urls', (req, res) => {
  const { originalUrl, title, tags } = req.body;

  if (!originalUrl || !isValidUrl(originalUrl)) {
    return res.status(400).json({ error: 'Invalid URL provided' });
  }

  let urls = readUrls();
  const shortCode = generateShortCode();
  
  // Ensure unique short code
  while (urls.find(url => url.shortCode === shortCode)) {
    shortCode = generateShortCode();
  }

  const newUrl = {
    id: Date.now(),
    shortCode,
    originalUrl,
    title: title || null,
    tags: tags || [],
    clicks: 0,
    createdAt: moment().format('YYYY-MM-DD'),
    updatedAt: moment().format('YYYY-MM-DD'),
    isArchived: false,
    isDeleted: false,
    shortUrl: `http://localhost:${PORT}/${shortCode}`
  };

  urls.push(newUrl);
  writeUrls(urls);

  res.json(newUrl);
});

// Get all URLs for dashboard
app.get('/api/urls', (req, res) => {
  const { search, sortBy, sortOrder, filter } = req.query;
  
  let urls = readUrls().filter(url => !url.isDeleted);

  // Apply filters
  if (filter === 'archived') {
    urls = urls.filter(url => url.isArchived);
  } else if (filter === 'active') {
    urls = urls.filter(url => !url.isArchived);
  }

  // Apply search
  if (search) {
    const searchTerm = search.toLowerCase();
    urls = urls.filter(url => 
      url.originalUrl.toLowerCase().includes(searchTerm) ||
      (url.title && url.title.toLowerCase().includes(searchTerm)) ||
      url.shortCode.toLowerCase().includes(searchTerm)
    );
  }

  // Apply sorting
  if (sortBy) {
    urls.sort((a, b) => {
      let aVal = a[sortBy];
      let bVal = b[sortBy];
      
      if (sortBy === 'createdAt' || sortBy === 'updatedAt') {
        aVal = new Date(aVal);
        bVal = new Date(bVal);
      }
      
      if (sortOrder === 'desc') {
        return bVal > aVal ? 1 : -1;
      } else {
        return aVal > bVal ? 1 : -1;
      }
    });
  } else {
    urls.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  res.json(urls);
});

// Update URL
app.put('/api/urls/:id', (req, res) => {
  const { id } = req.params;
  const { originalUrl, title, tags } = req.body;

  if (!originalUrl || !isValidUrl(originalUrl)) {
    return res.status(400).json({ error: 'Invalid URL provided' });
  }

  const urls = readUrls();
  const urlIndex = urls.findIndex(url => url.id == id);
  
  if (urlIndex === -1) {
    return res.status(404).json({ error: 'URL not found' });
  }

  urls[urlIndex] = {
    ...urls[urlIndex],
    originalUrl,
    title: title || null,
    tags: tags || [],
    updatedAt: moment().format('YYYY-MM-DD')
  };

  writeUrls(urls);
  res.json({ message: 'URL updated successfully' });
});

// Archive/Unarchive URL
app.patch('/api/urls/:id/archive', (req, res) => {
  const { id } = req.params;
  const { isArchived } = req.body;

  const urls = readUrls();
  const urlIndex = urls.findIndex(url => url.id == id);
  
  if (urlIndex === -1) {
    return res.status(404).json({ error: 'URL not found' });
  }

  urls[urlIndex] = {
    ...urls[urlIndex],
    isArchived: Boolean(isArchived),
    updatedAt: moment().format('YYYY-MM-DD')
  };

  writeUrls(urls);
  res.json({ message: `URL ${isArchived ? 'archived' : 'unarchived'} successfully` });
});

// Delete URL (soft delete)
app.delete('/api/urls/:id', (req, res) => {
  const { id } = req.params;

  const urls = readUrls();
  const urlIndex = urls.findIndex(url => url.id == id);
  
  if (urlIndex === -1) {
    return res.status(404).json({ error: 'URL not found' });
  }

  urls[urlIndex] = {
    ...urls[urlIndex],
    isDeleted: true,
    updatedAt: moment().format('YYYY-MM-DD')
  };

  writeUrls(urls);
  res.json({ message: 'URL deleted successfully' });
});

// Get analytics for a URL
app.get('/api/urls/:id/analytics', (req, res) => {
  const { id } = req.params;
  const { period = '30' } = req.query;

  const startDate = moment().subtract(parseInt(period), 'days').format('YYYY-MM-DD');
  const analytics = readAnalytics();
  
  const urlAnalytics = analytics
    .filter(entry => entry.urlId == id && entry.clickedAt >= startDate)
    .reduce((acc, entry) => {
      const date = moment(entry.clickedAt).format('YYYY-MM-DD');
      if (!acc[date]) {
        acc[date] = { date, clicks: 0, unique_clicks: new Set() };
      }
      acc[date].clicks++;
      acc[date].unique_clicks.add(entry.ipAddress);
      return acc;
    }, {});

  const result = Object.values(urlAnalytics).map(entry => ({
    date: entry.date,
    clicks: entry.clicks,
    unique_clicks: entry.unique_clicks.size
  }));

  res.json(result);
});

// Generate QR code for URL
app.get('/api/urls/:id/qr', async (req, res) => {
  const { id } = req.params;

  const urls = readUrls();
  const url = urls.find(u => u.id == id);

  if (!url) {
    return res.status(404).json({ error: 'URL not found' });
  }

  try {
    const qrCodeDataUrl = await QRCode.toDataURL(url.shortUrl);
    res.json({ qrCode: qrCodeDataUrl });
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate QR code' });
  }
});

// Get dashboard statistics
app.get('/api/stats', (req, res) => {
  const urls = readUrls().filter(url => !url.isDeleted);
  
  const stats = {
    totalUrls: urls.length,
    totalClicks: urls.reduce((sum, url) => sum + url.clicks, 0),
    activeUrls: urls.filter(url => !url.isArchived).length,
    archivedUrls: urls.filter(url => url.isArchived).length
  };

  res.json(stats);
});

// Serve the login page
app.get('/login', (req, res) => {
  res.sendFile(path.join(__dirname, 'login.html'));
});

// Serve the signup page
app.get('/signup', (req, res) => {
  res.sendFile(path.join(__dirname, 'signup.html'));
});

// Serve the dashboard
app.get('/dashboard', (req, res) => {
  res.sendFile(path.join(__dirname, 'dashboard.html'));
});

// Serve the landing page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Redirect short URL to original URL
app.get('/:shortCode', (req, res) => {
  const { shortCode } = req.params;

  const urls = readUrls();
  const url = urls.find(u => u.shortCode === shortCode && !u.isDeleted);

  if (!url) {
    return res.status(404).send('URL not found');
  }

  // Record analytics
  const analytics = readAnalytics();
  analytics.push({
    id: Date.now(),
    urlId: url.id,
    ipAddress: req.ip,
    userAgent: req.get('User-Agent'),
    referrer: req.get('Referrer'),
    clickedAt: moment().format('YYYY-MM-DD HH:mm:ss')
  });
  writeAnalytics(analytics);

  // Update click count
  const urlIndex = urls.findIndex(u => u.id === url.id);
  if (urlIndex !== -1) {
    urls[urlIndex].clicks++;
    writeUrls(urls);
  }

  // Redirect to original URL
  res.redirect(url.originalUrl);
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

app.listen(PORT, () => {
  console.log(`URL Shortener server running on http://localhost:${PORT}`);
  console.log(`Dashboard available at http://localhost:${PORT}/dashboard`);
}); 