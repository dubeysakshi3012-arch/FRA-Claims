# FRA Atlas - Complete Setup Guide for Windows

## 🚀 Quick Start (After Installing Prerequisites)

### Prerequisites Installation
1. **Node.js**: Download from [nodejs.org](https://nodejs.org/) (LTS version)
2. **PostgreSQL**: Download from [postgresql.org](https://www.postgresql.org/download/windows/)
3. **PostGIS**: Install PostGIS extension for PostgreSQL

### Step-by-Step Setup

#### 1. Install Prerequisites
```bash
# Download and install:
# - Node.js LTS from https://nodejs.org/
# - PostgreSQL from https://www.postgresql.org/download/windows/
# - PostGIS extension
```

#### 2. Verify Installation
```powershell
node --version
npm --version
psql --version
```

#### 3. Setup Database
```powershell
# Create database
createdb fra_atlas

# Enable PostGIS
psql -U postgres -d fra_atlas -c "CREATE EXTENSION IF NOT EXISTS postgis;"
```

#### 4. Configure Environment
Create `backend/.env` file with:
```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=fra_atlas
DB_USER=postgres
DB_PASSWORD=your_postgres_password
DB_SSL=false
JWT_SECRET=fra_atlas_super_secret_jwt_key_2024
JWT_EXPIRES_IN=24h
PORT=5000
NODE_ENV=development
CORS_ORIGIN=http://localhost:3000
MAX_FILE_SIZE=10485760
UPLOAD_PATH=./uploads
TESSERACT_LANG=eng
LOG_LEVEL=info
LOG_FILE=./logs/app.log
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

#### 5. Install Dependencies
```powershell
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

#### 6. Initialize Database
```powershell
cd backend
npm run setup:db
npm run seed
```

#### 7. Start Development Servers
```powershell
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

## 🎯 Access Points
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **API Health**: http://localhost:5000/health

## 🔧 Automated Setup Scripts

### Windows Batch Scripts
1. **setup-windows.bat** - Installs dependencies
2. **start-dev.bat** - Starts both servers

### Manual Commands
```powershell
# Run setup script
.\setup-windows.bat

# Start development servers
.\start-dev.bat
```

## 🧪 Testing the Application

### 1. Backend API Tests
```powershell
# Health check
curl http://localhost:5000/health

# Get villages
curl http://localhost:5000/api/v1/villages

# Get dashboard data
curl http://localhost:5000/api/v1/dashboard
```

### 2. Frontend Tests
- Open http://localhost:3000
- Test dashboard functionality
- Test map view
- Test data management pages

### 3. Database Tests
```powershell
# Connect to database
psql -U postgres -d fra_atlas

# Check tables
\dt

# Check sample data
SELECT * FROM villages LIMIT 5;
SELECT * FROM "fra_claims" LIMIT 5;
```

## 🐛 Troubleshooting

### Common Issues
1. **Port conflicts**: Change ports in .env and package.json
2. **Database connection**: Check PostgreSQL service and credentials
3. **Node modules**: Delete node_modules and run npm install
4. **File permissions**: Run PowerShell as Administrator

### Reset Everything
```powershell
# Stop all processes
# Delete node_modules
rmdir /s backend\node_modules
rmdir /s frontend\node_modules

# Reinstall
cd backend && npm install
cd ../frontend && npm install

# Reset database
psql -U postgres -c "DROP DATABASE IF EXISTS fra_atlas;"
createdb fra_atlas
psql -U postgres -d fra_atlas -c "CREATE EXTENSION IF NOT EXISTS postgis;"
cd backend && npm run setup:db && npm run seed
```

## 📊 Features to Test

### Dashboard
- Statistics cards
- Charts and graphs
- Recent activity
- Quick actions

### Map View
- Interactive map
- Village markers
- Layer controls
- Popup information

### Data Management
- Villages CRUD
- Claims processing
- Asset detection
- Scheme management
- Reports generation

### AI/ML Features
- OCR processing
- Asset detection
- Land classification
- Decision support

## 🎉 Success Indicators

✅ Backend server starts without errors
✅ Frontend loads at http://localhost:3000
✅ Database connection established
✅ Sample data loaded
✅ All API endpoints responding
✅ Map view displays villages
✅ Dashboard shows statistics

Your FRA Atlas system is now ready for development and testing!

