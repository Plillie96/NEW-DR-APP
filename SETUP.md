# Setup Guide

## Prerequisites

- Node.js 18+ (https://nodejs.org/)
- Docker & Docker Compose (https://www.docker.com/)
- PostgreSQL 15+ (for manual setup)
- Redis (for manual setup)
- Git

## Quick Start with Docker

### 1. Clone or Extract the Repository

```bash
cd fieldops-platform
```

### 2. Start All Services

```bash
docker-compose up
```

This will start:
- PostgreSQL database
- Redis cache
- Backend API (port 3000)
- Web application (port 5173)

### 3. Initialize Database

In another terminal:

```bash
# Run migrations
docker-compose exec backend npm run prisma:migrate

# Seed sample data
docker-compose exec backend npm run prisma:seed
```

### 4. Access the Application

- **Web App**: http://localhost:5173
- **API**: http://localhost:3000
- **API Docs**: http://localhost:3000/api

### Default Credentials

```
Email: admin@fieldops.com
Password: password123
Tenant ID: default
```

## Manual Setup (Without Docker)

### 1. Install Dependencies

```bash
# Root
npm install

# Backend
cd backend
npm install

# Web
cd ../web
npm install

# Mobile
cd ../mobile
npm install
```

### 2. Database Setup

#### Using PostgreSQL Locally

```bash
# Create database
createdb fieldops

# Set environment variables
cp backend/.env.example backend/.env
# Edit backend/.env with your DATABASE_URL
```

#### Run Migrations

```bash
cd backend
npm run prisma:migrate
npm run prisma:seed
```

### 3. Start Services

Open three terminals:

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Web:**
```bash
cd web
npm run dev
```

**Terminal 3 - Mobile (optional):**
```bash
cd mobile
npm run dev
```

## Environment Configuration

### Backend (.env)

```
DATABASE_URL=postgresql://user:password@localhost:5432/fieldops
REDIS_URL=redis://localhost:6379
JWT_SECRET=your-secret-key-change-this
OPENWEATHER_API_KEY=your-api-key (optional)
CORS_ORIGIN=http://localhost:5173
```

### Web (.env.local)

```
VITE_API_BASE_URL=http://localhost:3000
```

## Project Structure

```
fieldops-platform/
├── backend/           # NestJS API
│   ├── src/
│   │   ├── auth/      # Authentication
│   │   ├── projects/  # Projects module
│   │   ├── ...        # Other modules
│   │   └── main.ts
│   ├── prisma/
│   │   └── schema.prisma
│   └── package.json
├── web/              # React web app
│   ├── src/
│   │   ├── pages/
│   │   ├── store/
│   │   └── lib/
│   └── package.json
├── mobile/           # React Native app
│   ├── app/
│   └── package.json
└── docker-compose.yml
```

## Available Commands

### Backend
```bash
npm run dev              # Start development server
npm run build           # Build for production
npm run test            # Run tests
npm run lint            # Lint code
npm run prisma:generate # Generate Prisma client
npm run prisma:migrate  # Run database migrations
npm run prisma:seed     # Seed database
npm run prisma:studio   # Open Prisma Studio
```

### Web
```bash
npm run dev             # Start dev server on :5173
npm run build          # Build for production
npm run preview        # Preview production build
npm run lint           # Lint code
```

### Mobile
```bash
npm run start          # Start Expo dev server
npm run android        # Run on Android
npm run ios           # Run on iOS
npm run web           # Run in web browser
```

### Root (Monorepo)
```bash
npm run dev            # Start all services
npm run build          # Build all
npm run test           # Test all
npm run lint           # Lint all
npm run prisma:seed    # Seed database
```

## Database Management

### View Database (Prisma Studio)

```bash
cd backend
npm run prisma:studio
```

Opens browser at http://localhost:5555

### Reset Database

```bash
cd backend
npm run prisma:migrate reset
npm run prisma:seed
```

### View Database with GUI (pgAdmin)

Add to docker-compose.yml if needed:
```yaml
pgadmin:
  image: dpage/pgadmin4
  environment:
    PGADMIN_DEFAULT_EMAIL: admin@example.com
    PGADMIN_DEFAULT_PASSWORD: admin
  ports:
    - "5050:80"
```

## Troubleshooting

### Port Already in Use

- Backend (3000): `lsof -ti:3000 | xargs kill -9`
- Web (5173): `lsof -ti:5173 | xargs kill -9`
- PostgreSQL (5432): `lsof -ti:5432 | xargs kill -9`

### Database Connection Error

```bash
# Check PostgreSQL is running
docker ps

# View logs
docker logs fieldops-db

# Restart containers
docker-compose restart postgres
```

### Missing Dependencies

```bash
# Clean and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Migration Issues

```bash
cd backend

# Reset database (WARNING: deletes all data)
npm run prisma:migrate reset

# Push schema without migration
npm run prisma:db:push
```

## Production Deployment

### Build Docker Images

```bash
docker-compose build
```

### Push to Registry

```bash
docker tag fieldops-backend:latest myregistry/fieldops-backend:latest
docker push myregistry/fieldops-backend:latest
```

### Using PM2

```bash
# Install globally
npm install -g pm2

# Start backend
pm2 start backend/dist/main.js --name "fieldops-api"

# Monitor
pm2 monit
```

## API Documentation

Visit http://localhost:3000/api after starting the backend for Swagger documentation.

## Testing

```bash
# Backend tests
cd backend
npm run test

# Watch mode
npm run test:watch

# Coverage
npm run test:cov
```

## Development Tips

1. **Hot Reload**: Both backend and web support hot reload in development
2. **Prisma Studio**: Use `npm run prisma:studio` to visualize data
3. **API Testing**: Use Postman or Thunder Client with Bearer token
4. **Mobile Testing**: Use Expo Go app on phone or emulator
5. **Debugging**: Check browser console and server logs

## Support

For issues:
1. Check logs: `docker-compose logs -f`
2. Review API docs: http://localhost:3000/api
3. Check database: Visit Prisma Studio
4. Clear cache: `npm clean-install`

## Next Steps

1. Customize branding (logo, colors)
2. Add more cost codes and locations
3. Configure weather API key for auto-capture
4. Set up email notifications
5. Deploy to production server

---

**Happy building! 🚀**
