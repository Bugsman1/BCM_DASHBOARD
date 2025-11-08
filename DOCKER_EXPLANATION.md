# Docker in BCM Project - Complete Guide

## What is Docker?

Docker is a platform that allows you to package applications and their dependencies into lightweight, portable containers. Think of containers as standardized units that can run consistently across different environments (development, testing, production).

## Why Use Docker in BCM Project?

1. **Consistency**: Same environment across all developers and servers
2. **Isolation**: Each service runs independently without conflicts
3. **Scalability**: Easy to scale services up or down
4. **Portability**: Run anywhere Docker is installed
5. **Dependency Management**: All dependencies are bundled together

## BCM Project Docker Architecture

The BCM project uses a **microservices architecture** with Docker containers:

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │    Backend      │    │   Consumer      │
│   (React)       │    │   (Django)      │    │  (Kafka)       │
│   Port: 5173    │    │   Port: 8000    │    │                │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         └───────────────────────┼───────────────────────┘
                                 │
                    ┌─────────────────┐
                    │   PostgreSQL    │
                    │   Port: 5433    │
                    └─────────────────┘
                                 │
                    ┌─────────────────┐
                    │   Kafka         │
                    │   Port: 29093   │
                    └─────────────────┘
                                 │
                    ┌─────────────────┐
                    │   Zookeeper     │
                    │   Port: 2181    │
                    └─────────────────┘
```

## Services Breakdown

### 1. Frontend Service (`frontend`)
- **Technology**: React + Vite
- **Port**: 5173 (accessible at http://localhost:5173)
- **Purpose**: User interface for the BCM dashboard
- **Features**: Real-time data display, charts, authentication

### 2. Backend Service (`backend`)
- **Technology**: Django + Django REST Framework
- **Port**: 8000 (accessible at http://localhost:8000)
- **Purpose**: API server, database operations, business logic
- **Features**: REST API, authentication, database models

### 3. Consumer Service (`consumer`)
- **Technology**: Django management command
- **Purpose**: Consumes messages from Kafka and stores them in database
- **Features**: Real-time data ingestion, message processing

### 4. Database Service (`db`)
- **Technology**: PostgreSQL 14
- **Port**: 5433 (accessible at localhost:5433)
- **Purpose**: Store application data, transactions, user information
- **Features**: Persistent data storage, ACID compliance

### 5. Kafka Service (`kafka`)
- **Technology**: Apache Kafka 7.3.2
- **Port**: 29093 (accessible at localhost:29093)
- **Purpose**: Message broker for real-time data streaming
- **Features**: High-throughput, fault-tolerant messaging

### 6. Zookeeper Service (`zookeeper`)
- **Technology**: Apache Zookeeper 7.3.2
- **Port**: 2181
- **Purpose**: Coordinate Kafka cluster, manage metadata
- **Features**: Distributed coordination, configuration management

## Docker Files Explained

### 1. `docker-compose.yml` - Main Configuration

This file defines all services and their relationships:

```yaml
services:
  frontend:
    build: ./frontend          # Build from frontend directory
    ports:
      - "5173:5173"           # Map host port 5173 to container port 5173
    depends_on:                # Wait for backend to be healthy
      backend:
        condition: service_healthy
    volumes:                   # Mount local directory for development
      - ./frontend:/app
      - /app/node_modules      # Preserve container's node_modules
```

**Key Concepts:**
- **`build`**: Specifies where to find the Dockerfile
- **`ports`**: Maps host ports to container ports (host:container)
- **`depends_on`**: Defines service startup order
- **`volumes`**: Mounts local directories into containers
- **`networks`**: Connects services to the same network

### 2. `backend/Dockerfile` - Backend Container

```dockerfile
FROM python:3.11-slim          # Base image: Python 3.11 slim version
ENV PYTHONDONTWRITEBYTECODE=1  # Don't create .pyc files
ENV PYTHONUNBUFFERED=1         # Don't buffer Python output
WORKDIR /app                    # Set working directory in container
RUN apt-get update && apt-get install -y build-essential libpq-dev curl
COPY requirements.txt /app/     # Copy requirements first (for caching)
RUN pip install -r requirements.txt
COPY . /app                     # Copy all source code
EXPOSE 8000                     # Document the port
CMD ["daphne", "-b", "0.0.0.0", "-p", "8000", "bcm.asgi:application"]
```

**Key Concepts:**
- **`FROM`**: Specifies the base image
- **`ENV`**: Sets environment variables
- **`WORKDIR`**: Sets the working directory
- **`RUN`**: Executes commands during build
- **`COPY`**: Copies files from host to container
- **`EXPOSE`**: Documents which ports the container uses
- **`CMD`**: Default command to run when container starts

### 3. `frontend/Dockerfile` - Frontend Container

```dockerfile
FROM node:20-bullseye          # Base image: Node.js 20
WORKDIR /app                    # Set working directory
COPY package.json package-lock.json ./  # Copy package files first
RUN npm ci --no-audit --prefer-offline  # Install dependencies
COPY . /app                     # Copy source code
EXPOSE 5173                     # Document the port
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0", "--port", "5173"]
```

**Key Concepts:**
- **Layer Caching**: Package files copied first for better caching
- **`npm ci`**: Clean install for consistent builds
- **Host Binding**: `--host 0.0.0.0` allows external connections

## How Docker Works in This Project

### 1. Container Lifecycle

```
Build → Run → Stop → Remove
  ↓       ↓      ↓      ↓
docker   docker  docker docker
build    run     stop   rm
```

### 2. Network Communication

All services communicate through the `bcm-network`:

```yaml
networks:
  bcm-network:
    driver: bridge  # Default network driver
```

- **Bridge Network**: Allows containers to communicate with each other
- **Service Discovery**: Services can reach each other by name (e.g., `db`, `kafka`)
- **Port Mapping**: External access through host ports

### 3. Volume Management

```yaml
volumes:
  - ./backend:/app              # Development: sync local changes
  - /app/node_modules           # Preserve container dependencies
  - postgres_data:/var/lib/postgresql/data  # Persistent database storage
```

- **Bind Mounts**: `./backend:/app` syncs local files with container
- **Named Volumes**: `postgres_data` persists data across container restarts

### 4. Health Checks

```yaml
healthcheck:
  test: ["CMD-SHELL", "curl -f http://localhost:8000/api/health/ || exit 1"]
  interval: 30s
  timeout: 10s
  retries: 3
```

- **Health Checks**: Ensure services are truly ready, not just started
- **Dependencies**: Other services wait for healthy status before starting

## How to Use Docker in BCM Project

### 1. Starting the Project

```bash
# Start all services
docker-compose up -d

# Start specific service
docker-compose up -d backend

# Start with logs
docker-compose up
```

### 2. Stopping the Project

```bash
# Stop all services
docker-compose down

# Stop and remove volumes (WARNING: deletes database data)
docker-compose down -v

# Stop specific service
docker-compose stop backend
```

### 3. Viewing Logs

```bash
# All services logs
docker-compose logs

# Specific service logs
docker-compose logs backend

# Follow logs in real-time
docker-compose logs -f frontend

# Last 100 lines
docker-compose logs --tail=100 backend
```

### 4. Accessing Services

```bash
# Access backend API
curl http://localhost:8000/api/health/

# Access frontend
# Open http://localhost:5173 in browser

# Access database
docker-compose exec db psql -U postgres -d bcm

# Access Kafka
docker-compose exec kafka kafka-topics --list --bootstrap-server localhost:9092
```

### 5. Development Workflow

```bash
# 1. Start services
docker-compose up -d

# 2. Make code changes (files are synced via volumes)

# 3. Restart specific service if needed
docker-compose restart backend

# 4. View logs for debugging
docker-compose logs -f backend

# 5. Stop when done
docker-compose down
```

## Docker Commands Reference

### Basic Commands

```bash
# Build images
docker-compose build

# Build specific service
docker-compose build backend

# Force rebuild (no cache)
docker-compose build --no-cache

# Pull latest images
docker-compose pull

# View running containers
docker-compose ps

# View all containers (including stopped)
docker-compose ps -a
```

### Service Management

```bash
# Start service
docker-compose start backend

# Stop service
docker-compose stop backend

# Restart service
docker-compose restart backend

# Remove service
docker-compose rm backend

# Scale service
docker-compose up -d --scale consumer=3
```

### Debugging Commands

```bash
# Execute command in running container
docker-compose exec backend python manage.py shell

# Access container shell
docker-compose exec backend bash

# View container details
docker-compose exec backend env

# Check container resources
docker stats
```

## Environment Variables

### Backend Environment

```yaml
environment:
  - POSTGRES_HOST=db           # Database host (container name)
  - POSTGRES_DB=bcm            # Database name
  - POSTGRES_USER=postgres     # Database user
  - POSTGRES_PASSWORD=1234     # Database password
```

### Frontend Environment

```yaml
environment:
  - VITE_API_BASE=http://localhost:8000  # Backend API URL
```

## Troubleshooting Common Issues

### 1. Port Already in Use

```bash
# Check what's using the port
netstat -an | grep 8000

# Kill process using port
sudo lsof -ti:8000 | xargs kill -9

# Or use different ports in docker-compose.yml
ports:
  - "8001:8000"  # Host port 8001, container port 8000
```

### 2. Container Won't Start

```bash
# Check logs
docker-compose logs backend

# Check container status
docker-compose ps

# Restart service
docker-compose restart backend

# Rebuild if needed
docker-compose build --no-cache backend
```

### 3. Database Connection Issues

```bash
# Check database container
docker-compose ps db

# Check database logs
docker-compose logs db

# Test database connection
docker-compose exec backend python manage.py dbshell

# Reset database (WARNING: deletes all data)
docker-compose down -v
docker-compose up -d
```

### 4. Volume Mount Issues

```bash
# Check volume mounts
docker-compose exec backend ls -la /app

# Recreate volumes
docker-compose down -v
docker-compose up -d

# Check volume permissions
ls -la ./backend
```

## Production Considerations

### 1. Security

```yaml
# Use environment files
env_file:
  - .env.production

# Restrict port access
ports:
  - "127.0.0.1:8000:8000"  # Only localhost access
```

### 2. Performance

```yaml
# Resource limits
deploy:
  resources:
    limits:
      memory: 1G
      cpus: '0.5'
    reservations:
      memory: 512M
      cpus: '0.25'
```

### 3. Monitoring

```yaml
# Add monitoring
services:
  prometheus:
    image: prom/prometheus
    ports:
      - "9090:9090"
  
  grafana:
    image: grafana/grafana
    ports:
      - "3000:3000"
```

## Best Practices

### 1. Development

- Use volumes for code synchronization
- Implement health checks for dependencies
- Use `.dockerignore` to exclude unnecessary files
- Keep Dockerfiles minimal and focused

### 2. Production

- Use multi-stage builds for smaller images
- Implement proper logging and monitoring
- Use secrets management for sensitive data
- Implement backup strategies for volumes

### 3. Maintenance

- Regularly update base images
- Monitor container resource usage
- Clean up unused images and volumes
- Keep docker-compose.yml versioned

## Summary

Docker in the BCM project provides:

1. **Consistent Environment**: Same setup across all environments
2. **Easy Development**: Start/stop services with simple commands
3. **Scalable Architecture**: Easy to add more services or scale existing ones
4. **Real-time Development**: Code changes reflect immediately
5. **Production Ready**: Same containers can run in production

The project uses Docker Compose to orchestrate multiple services, making it easy to develop, test, and deploy the entire BCM system as a cohesive unit.
