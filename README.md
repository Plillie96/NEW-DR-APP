# FieldOps Platform

A production-ready construction field operations and inventory management platform combining Raken-style daily reporting with Sortly-style inventory management.

## 🚀 Features

### Daily Reporting (Raken-Style)
- Create structured daily field reports
- Auto-capture weather conditions
- Attach photos and videos
- Generate PDF reports
- Digital sign-off workflow with locking

### Inventory Management (Sortly-Style)
- Multi-location inventory tracking
- QR/barcode code generation and scanning
- Check-in/out workflow
- Real-time inventory levels
- Low-stock alerts
- Complete movement history

### Time & Labor Tracking
- Time entry logging
- Cost code assignment
- Crew templates
- Production tracking
- Labor analytics

### Equipment Management
- Equipment profiles
- Maintenance scheduling
- Service history
- Usage logs
- Upcoming maintenance alerts

### Safety & Quality
- Customizable safety checklists
- Safety observations
- Incident reporting
- Photo documentation
- Safety metrics and trends

### Mobile App
- **Offline-first** architecture with SQLite
- Full functionality without internet
- Automatic sync when online
- QR/Barcode scanning
- Camera integration
- GPS location capture

### Enterprise Features
- Multi-tenant architecture
- Role-based access control (Admin, PM, Superintendent)
- Audit logging for all changes
- Document versioning
- Analytics dashboards
- API-first architecture

## 📋 Tech Stack

**Backend**: NestJS, PostgreSQL, Prisma, Redis, Bull

**Web**: React 18, TypeScript, Vite, TanStack Query, Zustand, Tailwind CSS

**Mobile**: React Native, Expo, SQLite

**DevOps**: Docker, Docker Compose

## 🏗️ Project Structure

```
fieldops-platform/
├── backend/              # NestJS API
│   ├── src/
│   │   ├── auth/        # Authentication & JWT
│   │   ├── projects/    # Project management
│   │   ├── daily-reports/
│   │   ├── time-entries/
│   │   ├── inventory/
│   │   ├── equipment/
│   │   ├── safety/
│   │   ├── documents/
│   │   ├── analytics/
│   │   ├── users/
│   │   ├── tenants/
│   │   └── main.ts
│   └── prisma/
│       └── schema.prisma
├── web/                 # React web app
├── mobile/              # React Native app
├── shared/              # Shared types
├── docs/                # Documentation
└── docker-compose.yml
```

## ⚡ Quick Start

### Option 1: Docker (Recommended)

```bash
# Clone the repository
git clone <repo-url> fieldops-platform
cd fieldops-platform

# Start all services
docker-compose up

# In another terminal, initialize database
docker-compose exec backend npm run prisma:migrate
docker-compose exec backend npm run prisma:seed
```

### Option 2: Manual Setup

```bash
# Install dependencies
npm install

# Backend setup
cd backend
cp .env.example .env
npm run prisma:migrate
npm run prisma:seed
npm run dev

# In another terminal, Web setup
cd web
npm run dev

# In another terminal, Mobile setup
cd mobile
npm run dev
```

## 🔐 Default Login

After seeding the database:

- **Email**: admin@fieldops.com
- **Password**: password123

## 📚 Documentation

- [Setup Guide](./SETUP.md) - Detailed installation instructions
- [API Documentation](./docs/API.md) - API endpoints and usage
- [Architecture](./docs/ARCHITECTURE.md) - System design overview
- [Contributing](./CONTRIBUTING.md) - Development guidelines

## 🐳 Docker Commands

```bash
# Start all services
docker-compose up

# Start in background
docker-compose up -d

# Stop services
docker-compose down

# View logs
docker-compose logs -f backend
docker-compose logs -f web

# Run migrations
docker-compose exec backend npm run prisma:migrate

# Seed database
docker-compose exec backend npm run prisma:seed
```

## 🔗 Access Points

- **Web App**: http://localhost:5173
- **API**: http://localhost:3000
- **API Docs**: http://localhost:3000/api
- **Database**: localhost:5432 (fieldops/fieldops_password)
- **Redis**: localhost:6379

## 📝 Environment Variables

See `.env.example` files in each workspace for required variables:

Key variables:
- `DATABASE_URL` - PostgreSQL connection string
- `JWT_SECRET` - Secret for JWT tokens
- `OPENWEATHER_API_KEY` - Weather API key (optional)
- `REDIS_URL` - Redis connection string

## 🧪 Running Tests

```bash
npm run test
```

## 🏗️ Building for Production

```bash
npm run build
```

## 📊 Database

PostgreSQL database with 42 tables covering:
- User management & authentication
- Multi-tenant isolation
- Projects and cost codes
- Daily reports with PDF storage
- Time entries and labor tracking
- Inventory items and locations
- Equipment and maintenance
- Safety checklists and observations
- Documents with versioning
- Audit logs

## 🔐 Security

- JWT authentication with refresh tokens
- Bcrypt password hashing
- SQL injection prevention (Prisma ORM)
- CORS configuration
- Rate limiting (ready to add)
- Multi-tenant data isolation
- Audit logging

## 🚀 Deployment

Docker images are optimized for production with multi-stage builds.

### Using Docker Compose

```bash
docker-compose -f docker-compose.prod.yml up -d
```

### Using Kubernetes

See deployment manifests in `/infra/k8s/`

### Using PM2

```bash
npm run build
pm2 start ecosystem.config.js --env production
```

## 📱 Mobile App Features

- Offline-first with SQLite
- Auto-sync when online
- QR/Barcode scanning
- Photo capture
- GPS tracking
- Works on iOS, Android, and Web

## 📊 Analytics

Dashboards for:
- Labor by cost code
- Inventory levels
- Safety metrics
- Equipment utilization
- Daily report summaries

## 🤝 Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) for guidelines.

## 📄 License

MIT

## 🆘 Support

For issues and questions:
1. Check existing issues
2. Review documentation
3. Create a new issue with details

---

**Built with ❤️ for construction teams**
