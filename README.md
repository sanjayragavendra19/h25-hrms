# HRMS Platform

Complete Human Resource Management System

## Setup Instructions

1. Copy environment file:
   ```bash
   cp .env.example .env
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Initialize database:
   ```bash
   npx prisma migrate dev --name init
   ```

4. Seed database:
   ```bash
   node prisma/seed.js
   ```

5. Start development servers:
   ```bash
   npm run dev
   ```

## Default Users

- Admin: admin@company.test / AdminPass123!
- Manager: manager@company.test / ManagerPass123!
- Employee1: employee1@company.test / Employee1Pass
- Employee2: employee2@company.test / Employee2Pass

## Docker

```bash
docker-compose up --build
```