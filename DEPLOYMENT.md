# Cloud Deployment Guide

## Option 1: Railway (Recommended - Easiest)

Railway offers $5/month free credits and is the easiest deployment option.

### Steps:

1. **Sign up for Railway**
   - Go to https://railway.app
   - Sign in with GitHub

2. **Create New Project**
   - Click "+ New Project"
   - Select "Deploy from GitHub repo"
   - Choose your repository: `Plillie96/NEW-DR-APP`

3. **Add PostgreSQL Database**
   - In your project, click "+ New"
   - Select "Database" → "PostgreSQL"
   - Railway will auto-generate connection string

4. **Configure Backend Service**
   - Click "+ New" → "GitHub Repo" → Select your repo
   - Set Root Directory: `backend`
   - Add environment variables:
     ```
     DATABASE_URL=${{Postgres.DATABASE_URL}}
     JWT_SECRET=your-super-secret-jwt-key-change-this
     PORT=3000
     NODE_ENV=production
     FRONTEND_URL=${{Web.url}}
     ```
   - Deploy command: `npm install && npx prisma migrate deploy && npm run build && node dist/main.js`

5. **Configure Web Service**
   - Click "+ New" → "GitHub Repo" → Select your repo
   - Set Root Directory: `web`
   - Add environment variables:
     ```
     VITE_API_URL=${{Backend.url}}
     ```
   - Deploy command: `npm install && npm run build`
   - Start command: `npx serve -s dist -l 3000`

6. **Generate Domains**
   - Click on each service
   - Go to "Settings" → "Generate Domain"
   - Copy the URLs and update environment variables

7. **Redeploy**
   - Push any change to GitHub or click "Deploy" in Railway

**Your app will be live at:**
- Backend: `https://your-backend.railway.app`
- Frontend: `https://your-web.railway.app`

---

## Option 2: Render (Free Tier Available)

Render offers completely free hosting but services spin down after inactivity.

### Steps:

1. **Sign up for Render**
   - Go to https://render.com
   - Sign in with GitHub

2. **Create Blueprint**
   - Click "New +" → "Blueprint"
   - Select your repository: `Plillie96/NEW-DR-APP`
   - Render will detect `render.yaml`

3. **Configure Environment Variables**
   - Set `JWT_SECRET` to a secure random string
   - Update URLs after deployment

4. **Deploy**
   - Click "Apply"
   - Wait 5-10 minutes for build

**Your app will be live at:**
- Backend: `https://fieldops-backend.onrender.com`
- Frontend: `https://fieldops-web.onrender.com`

---

## Option 3: Fly.io (Production-Ready)

For production deployment with global edge locations.

### Steps:

1. **Install Fly CLI**
   ```powershell
   iwr https://fly.io/install.ps1 -useb | iex
   ```

2. **Login**
   ```powershell
   fly auth login
   ```

3. **Deploy Backend**
   ```powershell
   cd backend
   fly launch --name fieldops-backend
   fly postgres create --name fieldops-db
   fly postgres attach fieldops-db
   fly secrets set JWT_SECRET=your-secret-key
   fly deploy
   ```

4. **Deploy Web**
   ```powershell
   cd ../web
   fly launch --name fieldops-web
   fly deploy
   ```

---

## Environment Variables Reference

### Backend (.env)
```env
DATABASE_URL=postgresql://user:password@host:5432/fieldops
JWT_SECRET=change-this-to-a-random-secure-string
PORT=3000
NODE_ENV=production
FRONTEND_URL=https://your-frontend-url.com
REDIS_URL=redis://localhost:6379
```

### Web (.env)
```env
VITE_API_URL=https://your-backend-url.com
```

---

## Mobile App Configuration

After deploying backend to cloud:

1. **Update API URL** in mobile app:
   ```typescript
   // mobile/app/config.ts
   export const API_URL = 'https://your-backend.railway.app';
   ```

2. **Rebuild mobile app**:
   ```powershell
   cd mobile
   npm run build
   ```

---

## Post-Deployment

1. **Database Migration**
   - Migrations run automatically via `prisma migrate deploy`

2. **Seed Database** (Optional)
   ```powershell
   # Connect to your cloud database and run:
   npx prisma db seed
   ```

3. **Test Your Deployment**
   - Try logging in: `admin@fieldops.com` / `password123`
   - Create a project
   - Upload a photo
   - Test voice features on mobile

---

## Monitoring & Logs

### Railway
- View logs: Click service → "Logs" tab
- Metrics: Click service → "Metrics" tab

### Render  
- View logs: Click service → "Logs"
- Events: Click service → "Events"

---

## Troubleshooting

**Build fails:**
- Check logs for missing dependencies
- Verify environment variables are set

**Database connection error:**
- Ensure `DATABASE_URL` is correctly set
- Check Prisma migrations ran successfully

**CORS errors:**
- Update `FRONTEND_URL` in backend
- Update `VITE_API_URL` in frontend

**Mobile app can't connect:**
- Update `API_URL` in mobile app config
- Ensure backend is publicly accessible
