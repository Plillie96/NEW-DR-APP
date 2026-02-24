# Build stage
FROM node:20-alpine AS builder

WORKDIR /app

# Copy root package files
COPY package*.json ./
COPY backend/package*.json ./backend/
COPY web/package*.json ./web/
COPY shared/package*.json ./shared/

# Install dependencies
RUN npm install

# Copy application code
COPY backend ./backend
COPY shared ./shared

# Build backend
RUN npm run build --workspace=backend

# Runtime stage
FROM node:20-alpine

WORKDIR /app

# Install dependencies for production
ENV NODE_ENV=production

COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/backend/dist ./dist
COPY --from=builder /app/backend/prisma ./prisma
COPY --from=builder /app/backend/package*.json ./

RUN npm ci --omit=dev

EXPOSE 3000

CMD ["node", "dist/main.js"]
