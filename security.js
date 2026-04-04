const rateLimit = require('express-rate-limit');
const helmet = require('helmet');
const mongoSanitize = require('express-mongo-sanitize');
const xss = require('xss-clean');

// Rate limiting - Chống brute force
const createRateLimiter = (windowMs, max, message) => {
  return rateLimit({
    windowMs,
    max,
    message: { error: message },
    standardHeaders: true,
    legacyHeaders: false,
  });
};

// Auth rate limiter - 5 requests per 15 minutes
const authLimiter = createRateLimiter(
  15 * 60 * 1000,
  5,
  'Quá nhiều lần đăng nhập thất bại. Vui lòng thử lại sau 15 phút.'
);

// General API rate limiter - 100 requests per 15 minutes
const apiLimiter = createRateLimiter(
  15 * 60 * 1000,
  100,
  'Quá nhiều requests. Vui lòng thử lại sau.'
);

// Strict rate limiter for sensitive operations - 10 requests per hour
const strictLimiter = createRateLimiter(
  60 * 60 * 1000,
  10,
  'Quá nhiều requests cho thao tác này. Vui lòng thử lại sau 1 giờ.'
);

// Input validation
const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

const validatePassword = (password) => {
  // At least 6 characters
  return password && password.length >= 6;
};

const sanitizeInput = (input) => {
  if (typeof input === 'string') {
    // Remove potential XSS
    return input.trim().replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
  }
  return input;
};

// SQL Injection prevention (for future SQL database)
const preventSQLInjection = (input) => {
  if (typeof input === 'string') {
    const sqlPattern = /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|EXECUTE|UNION|DECLARE)\b)/gi;
    if (sqlPattern.test(input)) {
      throw new Error('Invalid input detected');
    }
  }
  return input;
};

// CSRF Token generation
const crypto = require('crypto');

const generateCSRFToken = () => {
  return crypto.randomBytes(32).toString('hex');
};

const verifyCSRFToken = (token, sessionToken) => {
  return token === sessionToken;
};

// Security headers middleware
const securityHeaders = (app) => {
  // Helmet for security headers
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com", "https://cdn.tailwindcss.com"],
        scriptSrc: ["'self'", "'unsafe-inline'", "https://cdn.tailwindcss.com"],
        fontSrc: ["'self'", "https://fonts.gstatic.com"],
        imgSrc: ["'self'", "data:", "https:", "http:"],
        connectSrc: ["'self'"]
      }
    },
    crossOriginEmbedderPolicy: false
  }));

  // Prevent XSS attacks
  app.use(xss());

  // Prevent NoSQL injection
  app.use(mongoSanitize());

  // Disable X-Powered-By header
  app.disable('x-powered-by');
};

// Password strength checker
const checkPasswordStrength = (password) => {
  const strength = {
    score: 0,
    feedback: []
  };

  if (password.length >= 8) strength.score++;
  if (password.length >= 12) strength.score++;
  if (/[a-z]/.test(password)) strength.score++;
  if (/[A-Z]/.test(password)) strength.score++;
  if (/[0-9]/.test(password)) strength.score++;
  if (/[^a-zA-Z0-9]/.test(password)) strength.score++;

  if (strength.score < 3) {
    strength.feedback.push('Mật khẩu quá yếu. Nên có ít nhất 8 ký tự, bao gồm chữ hoa, chữ thường và số.');
  }

  return strength;
};

// Detect suspicious activity
const detectSuspiciousActivity = (req) => {
  const suspiciousPatterns = [
    /(\.\.|\/etc\/|\/var\/|\/usr\/)/i, // Path traversal
    /(union|select|insert|update|delete|drop|create|alter)/i, // SQL injection
    /(<script|javascript:|onerror=|onload=)/i, // XSS
    /(eval\(|exec\(|system\()/i // Code injection
  ];

  const checkString = JSON.stringify(req.body) + JSON.stringify(req.query) + req.url;

  for (const pattern of suspiciousPatterns) {
    if (pattern.test(checkString)) {
      return true;
    }
  }

  return false;
};

// Log suspicious activity
const logSuspiciousActivity = (req, reason) => {
  const log = {
    timestamp: new Date().toISOString(),
    ip: req.ip || req.connection.remoteAddress,
    method: req.method,
    url: req.url,
    userAgent: req.headers['user-agent'],
    reason
  };
  
  console.warn('⚠️  SUSPICIOUS ACTIVITY DETECTED:', log);
  
  // In production, save to file or send alert
  // fs.appendFileSync('security.log', JSON.stringify(log) + '\n');
};

module.exports = {
  authLimiter,
  apiLimiter,
  strictLimiter,
  validateEmail,
  validatePassword,
  sanitizeInput,
  preventSQLInjection,
  generateCSRFToken,
  verifyCSRFToken,
  securityHeaders,
  checkPasswordStrength,
  detectSuspiciousActivity,
  logSuspiciousActivity
};
