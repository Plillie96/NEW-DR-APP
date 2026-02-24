# 📚 FieldOps Platform - Documentation Index

## Welcome! 👋

This is your complete guide to the FieldOps construction management platform.

---

## 🚀 Getting Started (Start Here!)

### For New Users
1. **[QUICKSTART.md](./QUICKSTART.md)** - 5-minute quick start guide
2. **[GETTING_STARTED.md](./GETTING_STARTED.md)** - Comprehensive getting started guide
3. **[PROJECT_COMPLETE.md](./PROJECT_COMPLETE.md)** - What's been built

### For Installation
1. **[SETUP.md](./SETUP.md)** - Detailed setup and installation guide
2. **[setup.bat](./setup.bat)** - Windows automated setup script
3. **[setup.sh](./setup.sh)** - Linux/Mac automated setup script

---

## 📖 Main Documentation

### [README.md](./README.md)
Complete project overview including:
- Feature descriptions
- Tech stack details
- Project structure
- Quick start instructions
- Deployment information

### [SETUP.md](./SETUP.md)
Installation and configuration guide covering:
- Prerequisites
- Docker setup
- Manual setup
- Environment configuration
- Troubleshooting

### [QUICKSTART.md](./QUICKSTART.md)
Quick reference with:
- Fast setup instructions
- Key commands
- Access points
- Login credentials

### [GETTING_STARTED.md](./GETTING_STARTED.md)
Complete overview including:
- Project structure
- Feature checklist
- Tech stack table
- Learning resources
- Next steps

### [PROJECT_COMPLETE.md](./PROJECT_COMPLETE.md)
Project summary covering:
- What's included
- Module descriptions
- Database schema
- Statistics
- Verification checklist

---

## 🛠️ API Documentation

### Swagger/OpenAPI Documentation
After starting the backend server, visit:
- **http://localhost:3000/api**

Features:
- 50+ endpoints documented
- Request/response examples
- Authentication details
- Try-it-out functionality

### API Endpoints by Module

**Authentication**
- `POST /auth/login` - User login
- `POST /auth/register` - User registration
- `POST /auth/refresh` - Refresh token

**Projects**
- `GET /projects` - List projects
- `POST /projects` - Create project
- `GET /projects/:id` - Get project details
- `PUT /projects/:id` - Update project
- `GET /projects/:id/dashboard` - Project dashboard

**Daily Reports**
- `GET /daily-reports/project/:projectId` - List reports
- `POST /daily-reports` - Create report
- `GET /daily-reports/:id` - Get report details
- `PUT /daily-reports/:id` - Update report

**Time Entries**
- `GET /time-entries` - List entries
- `POST /time-entries` - Create entry
- `PUT /time-entries/:id` - Update entry

**Inventory**
- `GET /inventory/items` - List items
- `POST /inventory/items` - Create item
- `POST /inventory/movements` - Log movement

**Equipment**
- `GET /equipment` - List equipment
- `POST /equipment` - Create equipment
- `PUT /equipment/:id` - Update equipment

**Safety**
- `GET /safety/checklists` - List checklists
- `POST /safety/observations` - Create observation
- `GET /safety/observations` - List observations

**Documents**
- `GET /documents` - List documents
- `POST /documents` - Upload document

**Analytics**
- `GET /analytics/labor/:projectId` - Labor analytics
- `GET /analytics/inventory` - Inventory analytics
- `GET /analytics/safety` - Safety metrics

---

## 📁 Project Structure Guide

```
fieldops-platform/
│
├── backend/                    # NestJS API Server
│   ├── src/
│   │   ├── auth/              # Authentication module
│   │   ├── projects/          # Projects management
│   │   ├── daily-reports/     # Daily reporting
│   │   ├── time-entries/      # Time tracking
│   │   ├── inventory/         # Inventory management
│   │   ├── equipment/         # Equipment management
│   │   ├── safety/            # Safety module
│   │   ├── documents/         # Document management
│   │   ├── analytics/         # Analytics module
│   │   ├── users/             # User management
│   │   ├── tenants/           # Tenant management
│   │   ├── prisma/            # Database service
│   │   ├── app.module.ts      # Root module
│   │   └── main.ts            # Entry point
│   ├── prisma/
│   │   ├── schema.prisma      # Database schema
│   │   └── seed.ts            # Database seed script
│   ├── Dockerfile             # Backend container
│   ├── package.json           # Dependencies
│   ├── tsconfig.json          # TypeScript config
│   └── nest-cli.json          # NestJS CLI config
│
├── web/                        # React Web Application
│   ├── src/
│   │   ├── pages/
│   │   │   ├── LoginPage.tsx  # Authentication
│   │   │   └── Dashboard.tsx  # Main dashboard
│   │   ├── store/
│   │   │   └── auth.ts        # Auth state management
│   │   ├── lib/
│   │   │   └── api.ts         # API client
│   │   ├── components/        # Reusable components
│   │   ├── App.tsx            # Root component
│   │   ├── main.tsx           # Entry point
│   │   └── index.css          # Global styles
│   ├── public/                # Static files
│   ├── Dockerfile             # Web container
│   ├── docker.nginx.conf      # nginx config
│   ├── package.json           # Dependencies
│   ├── vite.config.ts         # Vite configuration
│   ├── tailwind.config.js     # Tailwind CSS config
│   └── tsconfig.json          # TypeScript config
│
├── mobile/                     # React Native Mobile App
│   ├── app/
│   │   ├── _layout.tsx        # Root layout
│   │   └── (tabs)/
│   │       ├── _layout.tsx    # Tabs layout
│   │       ├── index.tsx      # Dashboard screen
│   │       ├── projects.tsx   # Projects screen
│   │       ├── inventory.tsx  # Inventory screen
│   │       ├── scanner.tsx    # QR scanner screen
│   │       └── profile.tsx    # Profile screen
│   ├── lib/
│   │   ├── database.ts        # SQLite setup
│   │   └── api.ts             # API client
│   ├── app.json               # Expo configuration
│   ├── package.json           # Dependencies
│   └── tsconfig.json          # TypeScript config
│
├── docker-compose.yml         # All services config
├── package.json               # Root configuration
├── .gitignore                 # Git ignore rules
│
├── README.md                  # Main documentation
├── SETUP.md                   # Setup guide
├── QUICKSTART.md              # Quick reference
├── GETTING_STARTED.md         # Comprehensive guide
├── PROJECT_COMPLETE.md        # Project summary
├── DOCUMENTATION_INDEX.md     # This file
│
├── setup.bat                  # Windows setup script
└── setup.sh                   # Linux/Mac setup script
```

---

## 🎯 By Role

### For Backend Developers
- Start with [SETUP.md](./SETUP.md) Backend section
- Review [backend/README.md](./backend/README.md) if available
- Check NestJS documentation: https://docs.nestjs.com
- Review [backend/prisma/schema.prisma](./backend/prisma/schema.prisma)

### For Frontend Developers
- Start with [web/README.md](./web/README.md) if available
- Review [GETTING_STARTED.md](./GETTING_STARTED.md)
- Check React documentation: https://react.dev
- Check Tailwind documentation: https://tailwindcss.com

### For Mobile Developers
- Review [mobile/README.md](./mobile/README.md) if available
- Check React Native docs: https://reactnative.dev
- Check Expo docs: https://docs.expo.dev

### For DevOps/Infrastructure
- Review [docker-compose.yml](./docker-compose.yml)
- Check [SETUP.md](./SETUP.md) Docker section
- Review backend/Dockerfile and web/Dockerfile
- Check nginx configuration in web/nginx.conf

### For Database Administrators
- Review [backend/prisma/schema.prisma](./backend/prisma/schema.prisma)
- Check [SETUP.md](./SETUP.md) Database section
- Run `npm run prisma:studio` for visual database editor

---

## 📋 Common Tasks

### I want to...

**Start the application**
→ See [QUICKSTART.md](./QUICKSTART.md)

**Install the project**
→ See [SETUP.md](./SETUP.md)

**Understand the architecture**
→ See [GETTING_STARTED.md](./GETTING_STARTED.md)

**View API documentation**
→ Start backend and visit http://localhost:3000/api

**Modify database schema**
→ Edit `backend/prisma/schema.prisma` and run `npm run prisma:migrate`

**View database visually**
→ Run `npm run prisma:studio` (port 5555)

**Seed new data**
→ Edit `backend/prisma/seed.ts` and run `npm run prisma:seed`

**Deploy to production**
→ See [SETUP.md](./SETUP.md) Production Deployment section

**Test the API**
→ Visit http://localhost:3000/api after starting backend

**Configure environment**
→ Copy `.env.example` to `.env` and configure values

**Fix permission issues**
→ Return to [SETUP.md](./SETUP.md) Troubleshooting section

---

## 🔐 Security Documentation

### Default Credentials
```
Email: admin@fieldops.com
Password: password123
Tenant ID: default
```

### Change Immediately In Production
1. Database password
2. JWT_SECRET environment variable
3. CORS_ORIGIN configuration
4. Admin user password

---

## 🚀 Deployment Guides

### Docker Deployment
See [SETUP.md](./SETUP.md) "Production Deployment" section

### Manual Server Deployment
See [SETUP.md](./SETUP.md) "Using PM2" section

### Cloud Deployment
Supported platforms:
- AWS (EC2, ECS, Lambda)
- Google Cloud Platform
- Azure
- DigitalOcean
- Heroku
- Railway.app

---

## 📞 Getting Help

### If you encounter issues:

1. **Check Logs**
   ```
   docker-compose logs -f backend
   docker-compose logs -f web
   ```

2. **Review Documentation**
   - [SETUP.md](./SETUP.md) - Troubleshooting section
   - [QUICKSTART.md](./QUICKSTART.md) - Common issues
   - [README.md](./README.md) - Feature documentation

3. **Test API**
   - Visit http://localhost:3000/api
   - Try endpoints in Swagger UI

4. **Check Database**
   - Run `npm run prisma:studio`
   - Visual database editor on port 5555

5. **Check Port Availability**
   - Backend: 3000
   - Web: 5173
   - PostgreSQL: 5432
   - Redis: 6379

---

## 📚 External Resources

### Backend Development
- NestJS: https://docs.nestjs.com
- Prisma: https://www.prisma.io/docs
- PostgreSQL: https://www.postgresql.org/docs
- Redis: https://redis.io/docs

### Frontend Development
- React: https://react.dev
- Vite: https://vitejs.dev
- Tailwind CSS: https://tailwindcss.com
- TypeScript: https://www.typescriptlang.org

### Mobile Development
- React Native: https://reactnative.dev
- Expo: https://docs.expo.dev
- SQLite: https://www.sqlite.org/docs.html

### DevOps & Infrastructure
- Docker: https://docs.docker.com
- Docker Compose: https://docs.docker.com/compose
- nginx: https://nginx.org/en/docs

---

## 🎓 Learning Path

### Beginner
1. Read [README.md](./README.md) - Overview
2. Follow [QUICKSTART.md](./QUICKSTART.md) - Get running
3. Explore UI and features
4. Review [GETTING_STARTED.md](./GETTING_STARTED.md)

### Intermediate
1. Study [SETUP.md](./SETUP.md) - How it works
2. Check API documentation
3. Review code structure
4. Understand database schema

### Advanced
1. Modify source code
2. Build custom features
3. Deploy to production
4. Monitor and optimize

---

## ✨ You're All Set!

Everything is installed and ready. Start with [QUICKSTART.md](./QUICKSTART.md) and you'll be up and running in 5 minutes.

---

**Questions? Check the relevant documentation file above!**

Happy Building! 🚀
