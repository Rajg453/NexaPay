# Use lightweight Node.js 20 Alpine base image
FROM node:20-alpine

# Set working directory inside the container
WORKDIR /app

# Copy package files first so Docker caches npm install when dependencies don't change
COPY package*.json ./

# Install dependencies cleanly
RUN npm ci

# Copy the rest of the backend source code
COPY . .

# Compile TypeScript (src/ -> dist/)
RUN npm run build

# Expose the backend port
EXPOSE 5000

# Start the compiled Express server
CMD ["npm", "start"]

