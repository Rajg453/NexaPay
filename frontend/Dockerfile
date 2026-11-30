# Stage 1: Build the Vite + React production bundle
FROM node:20-alpine AS build

WORKDIR /app

# Copy package files and install dependencies
COPY package*.json ./
RUN npm ci

# Copy source code
COPY . .

# Pass backend API URL at build time (can be overridden in docker-compose or docker build)
ARG VITE_API_URL=http://localhost:5000/api
ENV VITE_API_URL=$VITE_API_URL

# Build static files into /app/dist
RUN npm run build

# Stage 2: Serve static files with Nginx
FROM nginx:alpine

# Copy built Vite assets from Stage 1
COPY --from=build /app/dist /usr/share/nginx/html

# Configure Nginx so React Router paths (e.g. /login, /add-money) fall back to index.html
RUN printf 'server {\n  listen 80;\n  location / {\n    root /usr/share/nginx/html;\n    index index.html;\n    try_files $uri $uri/ /index.html;\n  }\n}\n' > /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]

