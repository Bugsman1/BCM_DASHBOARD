FROM node:20-bullseye

WORKDIR /app

# Copy package files first for better layer caching
COPY package.json package-lock.json ./

# Clean install dependencies (no package-lock modifications)
RUN npm ci --no-audit --prefer-offline

# Copy all other files
COPY . /app

# Expose port for Vite
EXPOSE 5173

# Run Vite dev server with proper host binding
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0", "--port", "5173"]