# 🚀 FieldOps Platform - Quick Start Guide

Your complete construction management platform is ready!

## ✅ What's Been Set Up

- ✅ Complete NestJS backend with 10 modules
- ✅ PostgreSQL database schema with 42 tables
- ✅ React web application
- ✅ React Native mobile app
- ✅ Docker Compose configuration
- ✅ All dependencies installed (npm packages)
- ✅ Database seeding script

## 🐳 Start with Docker (Recommended)

### Prerequisites
1. **Install Docker Desktop** if not already installed:
   - Windows: https://www.docker.com/products/docker-desktop
   - Start Docker Desktop application

2. **Verify Docker is running:**
   ```powershell
   docker --version
   docker-compose --version
   ```

### Start Services

```powershell
cd C:\Users\natha\fieldops-platform

# Start all services
docker-compose up

# In another terminal, initialize database
docker-compose exec backend npm run prisma:migrate
docker-compose exec backend npm run prisma:seed
```

### Access the Application

- **Web App**: http://localhost:5173
- **API**: http://localhost:3000
- **API Docs**: http://localhost:3000/api

**Login:**
- Email: `admin@fieldops.com`
- Password: `password123`

---

## 💻 Manual Start (Without Docker)

If you prefer to run services individually:

### Terminal 1 - Start Backend

```powershell
cd backend
cp .env.example .env

# Install PostgreSQL locally or use Docker for just the database
# Then set DATABASE_URL in .env

npm run prisma:migrate
npm run prisma:seed
npm run dev
```

Backend will run on: http://localhost:3000

### Terminal 2 - Start Web

```powershell
cd web
npm run dev
```

Web will run on: http://localhost:5173

### Terminal 3 - Start Mobile (Optional)

```powershell
cd mobile
npm run dev
```

---

## 📱 Mobile App

For development, use Expo Go app:

1. **Install Expo Go** on your phone
2. **Run**: `npm run dev` in mobile directory
3. **Scan QR code** from terminal with Expo Go app

---

## 🔑 Default Credentials

```
Email: admin@fieldops.com
Password: password123
Tenant ID: default
```

---

## 📚 File Locations

```
C:\Users\natha\fieldops-platform\

├── backend/           # NestJS API
├── web/              # React web app
├── mobile/           # React Native app
├── docker-compose.yml # Docker configuration
├── SETUP.md          # Detailed setup guide
└── README.md         # Full documentation
```

---

## ✨ Key Features

### Daily Reporting
- Create structured field reports
- Auto-capture weather
- Attach photos/videos
- Generate PDF reports

### Inventory Management
- QR/barcode scanning
- Multi-location tracking
- Real-time inventory levels
- Movement history

### Time Tracking
- Time entry logging
- Cost code assignment
- Labor analytics

### Equipment Management
- Equipment profiles
- Maintenance scheduling
- Usage logs

### Safety
- Customizable checklists
- Safety observations
- Incident reports

### Mobile
- Offline-first architecture
- Full functionality without internet
- Auto-sync when online

---

## 🛠️ Useful Commands

```powershell
# View logs
docker-compose logs -f backend

# Stop all services
docker-compose down

# Reset database (WARNING: deletes all data)
cd backend
npm run prisma:migrate reset
npm run prisma:seed

# View database graphically
cd backend
npm run prisma:studio
```

---

## 🚀 Next Steps

1. **Start Docker**: Launch Docker Desktop
2. **Start Services**: Run `docker-compose up`
3. **Initialize DB**: Run migration & seed commands
4. **Access App**: Visit http://localhost:5173
5. **Explore**: Log in and test the features

---

## 📞 Getting Help

1. **Setup Issues**: See [SETUP.md](./SETUP.md)
2. **API Documentation**: Visit http://localhost:3000/api
3. **Database Issues**: Use Prisma Studio (`npm run prisma:studio`)
4. **Logs**: Check `docker-compose logs -f`

---

## 🎉 You're All Set!

Everything is installed and ready to run. Just start Docker Desktop and run:

```powershell
docker-compose up
```

Happy building! 🚧📱💪
