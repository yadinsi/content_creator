# Development Setup Guide

## Project Structure
```
content-platform/
├── client/                 # Frontend application
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── services/      # API services
│   │   ├── store/        # Redux store
│   │   └── utils/        # Utility functions
│   ├── public/           # Static assets
│   └── package.json
├── server/                # Backend application
│   ├── src/
│   │   ├── api/         # API routes
│   │   ├── services/    # Business logic
│   │   ├── models/      # Data models
│   │   └── utils/       # Utility functions
│   ├── config/          # Configuration files
│   └── package.json
├── shared/               # Shared code/types
│   ├── types/
│   └── constants/
└── docker/              # Docker configuration
    ├── development/
    └── production/
```

## Environment Setup

### Prerequisites
```bash
# Required software
- Node.js (v18+)
- Docker & Docker Compose
- MongoDB
- Redis
```

### Environment Variables
```env
# Backend (.env)
NODE_ENV=development
PORT=3000
MONGODB_URI=mongodb://localhost:27017/content_platform
REDIS_URL=redis://localhost:6379
OPENAI_API_KEY=your_api_key
JWT_SECRET=your_jwt_secret

# Frontend (.env)
VITE_API_URL=http://localhost:3000/api
VITE_WS_URL=ws://localhost:3000
```

## Development Commands

### Backend Setup
```bash
# Install dependencies
cd server
npm install

# Start development server
npm run dev

# Run tests
npm test

# Build production
npm run build
```

### Frontend Setup
```bash
# Install dependencies
cd client
npm install

# Start development server
npm run dev

# Build production
npm run build

# Run tests
npm test
```

### Docker Setup
```bash
# Development environment
docker-compose -f docker/development/docker-compose.yml up

# Production environment
docker-compose -f docker/production/docker-compose.yml up
```

## Initial Configuration

### 1. Database Setup
```typescript
// server/src/config/database.ts
import mongoose from 'mongoose';

export const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB connected');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
};
```

### 2. API Configuration
```typescript
// server/src/config/api.ts
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';

export const configureAPI = (app: express.Application) => {
  app.use(cors());
  app.use(helmet());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
};
```

### 3. Redis Setup
```typescript
// server/src/config/redis.ts
import Redis from 'ioredis';

export const redis = new Redis(process.env.REDIS_URL);
```

## Development Guidelines

### 1. Code Style
- Use ESLint and Prettier
- Follow TypeScript best practices
- Write unit tests for all features
- Document all public APIs

### 2. Git Workflow
```bash
# Feature development
git checkout -b feature/feature-name
git commit -m "feat: description"
git push origin feature/feature-name

# Bug fixes
git checkout -b fix/bug-name
git commit -m "fix: description"
git push origin fix/bug-name
```

### 3. Testing Strategy
- Unit tests for all services
- Integration tests for API endpoints
- E2E tests for critical flows
- Performance testing for key features

### 4. Documentation
- API documentation with Swagger
- Component documentation with Storybook
- Code documentation with TSDoc
- README files for all major directories

## Monitoring Setup

### 1. Logging
```typescript
// server/src/config/logger.ts
import winston from 'winston';

export const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' })
  ]
});
```

### 2. Metrics
```typescript
// server/src/config/metrics.ts
import prometheus from 'prom-client';

export const metrics = {
  requestDuration: new prometheus.Histogram({
    name: 'http_request_duration_seconds',
    help: 'Duration of HTTP requests in seconds',
    labelNames: ['method', 'route', 'status']
  })
};
```

## Security Setup

### 1. Authentication
```typescript
// server/src/middleware/auth.ts
import jwt from 'jsonwebtoken';

export const authenticate = (req, res, next) => {
  try {
    const token = req.header('Authorization').replace('Bearer ', '');
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).send({ error: 'Please authenticate.' });
  }
};
```

### 2. Rate Limiting
```typescript
// server/src/middleware/rateLimiter.ts
import rateLimit from 'express-rate-limit';

export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
``` 