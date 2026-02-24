# Development stage
FROM node:20-alpine AS dev

WORKDIR /app

# Copy root package files
COPY package*.json ./
COPY web/package*.json ./web/
COPY shared/package*.json ./shared/

# Install dependencies
RUN npm install

# Copy application code
COPY web ./web
COPY shared ./shared

EXPOSE 5173

CMD ["npm", "run", "dev", "--workspace=web"]

# Build stage
FROM node:20-alpine AS builder

WORKDIR /app

# Copy root package files
COPY package*.json ./
COPY web/package*.json ./web/
COPY shared/package*.json ./shared/

# Install dependencies
RUN npm install

# Copy application code
COPY web ./web
COPY shared ./shared

# Build web app
RUN npm run build --workspace=web

# Production Server stage
FROM nginx:latest AS prod

# Copy nginx config
COPY web/nginx.conf /etc/nginx/nginx.conf

# Copy built app from builder
COPY --from=builder /app/web/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
