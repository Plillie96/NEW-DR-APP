# 🚀 FieldOps Platform - Local Development Setup

Your project is ready! Database and cache are running in Docker. Now start the backend and web apps locally.

## Current Status

✅ **All Services Running**
- PostgreSQL: `localhost:5432` (Docker)
- Redis: `localhost:6379` (Docker)
- Backend API: `http://localhost:3000`
- Web App: `http://localhost:5174`

✅ **Database Ready**
- Schema initialized
- Sample data seeded
- Default admin user created

## Quick Start (3 Steps)

### Step 1: ✅ Backend Ready

Your backend is running on `http://localhost:3000` with:
- All 10 modules loaded
- Database connected
- Swagger API docs available at `http://localhost:3000/api`

### Step 2: ✅ Database Ready

Your PostgreSQL database is initialized with:
- All 42 tables created
- Sample data loaded
- Ready for API calls

### Step 3: 🌐 Open Web App

Visit **http://localhost:5174** in your browser

**Login with:**
- Email: `admin@fieldops.com`
- Password: `password123`

**You're ready to go! No more setup needed.** 🎉

## 🎯 What's Running

```
Backend API:    http://localhost:3000
Web App:        http://localhost:5174
API Docs:       http://localhost:3000/api
Database:       localhost:5432 (PostgreSQL - Docker)
Cache:          localhost:6379 (Redis - Docker)
```

**All services are active and connected!**

## 📝 Commands Reference

**Database**
```powershell
# Run migrations
npm run prisma:migrate

# Seed sample data
npm run prisma:seed

# View database visually
npm run prisma:studio
```

**Development**
```powershell
# Backend (in backend/ directory)
npm run dev

# Web (in web/ directory)
npm run dev

# Mobile (in mobile/ directory)
npm run dev
```

**Docker Services**
```powershell
# View services
docker compose ps

# View logs
docker compose logs -f

# Stop services
docker compose down

# Start services
docker compose up -d
```

## 🐛 Troubleshooting

### "Connection refused" on port 3000
- Make sure backend terminal shows "Server running on port 3000"
- If you get an error, check that port 3000 is available
- Stop any other services using port 3000

### "Cannot find module" errors
- Make sure you ran `npm install` in the root directory
- Try deleting `node_modules` and running `npm install` again

### Database connection errors
- Check if Docker postgres is running: `docker compose ps`
- Verify DATABASE_URL in backend/.env is correct
- Check the backend logs for detailed errors

### Hot reload not working
- Make sure you're in development mode (NODE_ENV=development)
- Try restarting the dev server

## 📚 Full Documentation

- **QUICKSTART.md** - Quick reference
- **SETUP.md** - Complete setup guide
- **README.md** - Full documentation
- **GETTING_STARTED.md** - Comprehensive guide
- **DOCUMENTATION_INDEX.md** - All docs index

## 🎓 Next Steps

1. ✅ Start backend: `npm run dev` (in backend/)
2. ✅ Start web: `npm run dev` (in web/)
3. ✅ Open http://localhost:5173
4. ✅ Login with default credentials
5. ✅ Explore the application
6. ✅ Create sample projects and inventory items
7. ✅ Test daily reporting features
8. ✅ Try mobile app: `npm run dev` (in mobile/)

## 💡 Tips

- Keep all three terminals (Docker logs, backend, web) visible for easier debugging
- Check the browser console (F12) for frontend errors
- Check terminal output for backend errors
- Use Prisma Studio for database debugging: `npm run prisma:studio`
- API documentation is at http://localhost:3000/api

## ⚡ Fast Track

All-in-one command to initialize everything:
```powershell
# Backend terminal
cd backend && npm run prisma:migrate && npm run prisma:seed && npm run dev

# Web terminal
cd web && npm run dev

# Mobile terminal (optional)
cd mobile && npm run dev
```

---

**You're all set! Start with the backend and web app above.** 🎉
