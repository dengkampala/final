const env = require('./environment');

const corsOptions = {
  origin: (origin, callback) => {
    // Allow requests with no origin (curl, Postman, mobile)
    if (!origin) return callback(null, true);
    // Allow any localhost port (covers Vite dev server on any port)
    if (/^http:\/\/localhost(:\d+)?$/.test(origin)) return callback(null, true);
    // Allow configured frontend URL
    if (origin === env.FRONTEND_URL) return callback(null, true);
    // Allow any Render deployment URL in production
    if (env.NODE_ENV === 'production' && origin?.endsWith('.onrender.com')) return callback(null, true);
    callback(new Error(`CORS: origin ${origin} not allowed`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  exposedHeaders: ['X-Total-Count'],
};

module.exports = corsOptions;
