# 🚀 How to Run MedVault Application

## Prerequisites Check

Before running, ensure you have:
- ✅ Java 17 or higher installed
- ✅ Maven 3.6 or higher installed
- ✅ Node.js 18 or higher installed
- ✅ npm or yarn installed

---

## Step 1: Install Prerequisites (If Not Installed)

### Install Java 17
**Windows:**
1. Download from: https://adoptium.net/
2. Install and add to PATH
3. Verify: `java -version`

**Mac:**
```bash
brew install openjdk@17
```

**Linux:**
```bash
sudo apt install openjdk-17-jdk
```

### Install Maven
**Windows:**
1. Download from: https://maven.apache.org/download.cgi
2. Extract to `C:\Program Files\Apache\maven`
3. Add to PATH: `C:\Program Files\Apache\maven\bin`
4. Verify: `mvn -version`

**Mac:**
```bash
brew install maven
```

**Linux:**
```bash
sudo apt install maven
```

### Install Node.js
**All Platforms:**
Download from: https://nodejs.org/ (LTS version)

---

## Step 2: Run Backend

### Option A: Using Maven (Recommended)

Open a terminal in the project root:

```bash
cd backend
mvn clean install -DskipTests
mvn spring-boot:run
```

### Option B: Using IDE (IntelliJ IDEA / Eclipse)

1. Open `backend` folder in your IDE
2. Wait for Maven to download dependencies
3. Find `MedVaultApplication.java`
4. Right-click → Run 'MedVaultApplication'

### Option C: Using JAR file

```bash
cd backend
mvn clean package -DskipTests
java -jar target/medvault-backend-0.0.1-SNAPSHOT.jar
```

### Verify Backend is Running

Open browser: `http://localhost:8080/h2-console`

You should see the H2 database console.

---

## Step 3: Run Frontend

Open a **NEW** terminal (keep backend running):

```bash
cd frontend
npm install
npm run dev
```

### Verify Frontend is Running

Open browser: `http://localhost:5173`

You should see the MedVault landing page.

---

## Step 4: Access the Application

1. Open browser: `http://localhost:5173`
2. Click "Login" or "Register"
3. Create a new account or use demo accounts

### Demo Accounts (if seeded)
- **Patient**: `patient@test.com` / `password123`
- **Doctor**: `doctor@test.com` / `password123`

---

## 🐛 Troubleshooting

### Backend Issues

**Problem: Port 8080 already in use**
```bash
# Windows
netstat -ano | findstr :8080
taskkill /PID <PID> /F

# Mac/Linux
lsof -i :8080
kill -9 <PID>
```

**Problem: Maven not found**
- Install Maven (see Step 1)
- Or use your IDE to run the application

**Problem: Java version error**
- Ensure Java 17+ is installed
- Check: `java -version`
- Set JAVA_HOME environment variable

**Problem: Database error**
- Delete `backend/medvaultdb.mv.db`
- Restart backend

### Frontend Issues

**Problem: Port 5173 already in use**
```bash
# Kill the process or change port in vite.config.js
```

**Problem: npm not found**
- Install Node.js (see Step 1)

**Problem: Dependencies error**
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
```

**Problem: API connection error**
- Verify backend is running on port 8080
- Check browser console for errors
- Verify `frontend/src/utils/api.js` has correct baseURL

---

## 📝 Quick Commands Reference

### Backend
```bash
# Clean and build
mvn clean install -DskipTests

# Run application
mvn spring-boot:run

# Run with specific profile
mvn spring-boot:run -Dspring-boot.run.profiles=dev

# Package as JAR
mvn clean package -DskipTests

# Run JAR
java -jar target/medvault-backend-0.0.1-SNAPSHOT.jar
```

### Frontend
```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

---

## 🔍 Verify Everything is Working

### 1. Check Backend Health
Open: `http://localhost:8080/actuator/health` (if actuator is enabled)
Or: `http://localhost:8080/h2-console`

### 2. Check Frontend
Open: `http://localhost:5173`

### 3. Test API
```bash
# Test login endpoint
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"patient@test.com","password":"password123"}'
```

### 4. Check Database
1. Open: `http://localhost:8080/h2-console`
2. JDBC URL: `jdbc:h2:file:./medvaultdb`
3. Username: `sa`
4. Password: (empty)
5. Click "Connect"
6. Run query: `SELECT * FROM users;`

---

## 🎯 Complete Workflow Test

### As Patient:
1. Register new account at `/register`
2. Login at `/login`
3. Book appointment at `/book-appointment`
4. Check email for confirmation
5. View appointments at `/appointments`
6. Upload medical record at `/records`

### As Doctor:
1. Login with doctor account
2. View requests at `/doctor/requests`
3. Approve appointment
4. View today's appointments at `/doctor/appointments`
5. Start consultation
6. Complete consultation with diagnosis and prescriptions

---

## 📊 Monitoring

### Backend Logs
Watch the terminal where backend is running for:
- SQL queries
- API requests
- Errors and exceptions

### Frontend Logs
Open browser console (F12) to see:
- API calls
- State changes
- Errors

### Database
Use H2 console to:
- View all tables
- Check data
- Run queries

---

## 🛑 Stopping the Application

### Stop Backend
Press `Ctrl + C` in the backend terminal

### Stop Frontend
Press `Ctrl + C` in the frontend terminal

---

## 🔄 Restart Application

If you make code changes:

### Backend Changes
1. Stop backend (Ctrl + C)
2. Rebuild: `mvn clean install -DskipTests`
3. Restart: `mvn spring-boot:run`

### Frontend Changes
- Vite hot-reloads automatically
- If not working, restart: `npm run dev`

---

## 📦 Production Build

### Backend
```bash
cd backend
mvn clean package -DskipTests
java -jar target/medvault-backend-0.0.1-SNAPSHOT.jar
```

### Frontend
```bash
cd frontend
npm run build
# Serve the dist/ folder with nginx or similar
```

---

## 🎓 IDE Setup

### IntelliJ IDEA
1. Open `backend` folder
2. Wait for Maven import
3. Run `MedVaultApplication.java`
4. Open `frontend` folder in terminal
5. Run `npm run dev`

### VS Code
1. Install extensions:
   - Java Extension Pack
   - Spring Boot Extension Pack
   - ES7+ React/Redux/React-Native snippets
2. Open workspace
3. Run backend from Run menu
4. Run frontend in terminal

### Eclipse
1. Import as Maven project
2. Update project
3. Run as Spring Boot App
4. Open terminal for frontend

---

## 🌐 Access URLs

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:8080/api
- **H2 Console**: http://localhost:8080/h2-console
- **Swagger** (if enabled): http://localhost:8080/swagger-ui.html

---

## 📧 Email Configuration

If emails are not sending:
1. Check `backend/src/main/resources/application.properties`
2. Verify Gmail credentials
3. Enable "Less secure app access" or use App Password
4. Check spam folder

---

## 🎉 Success Indicators

You'll know everything is working when:
- ✅ Backend starts without errors
- ✅ Frontend loads at localhost:5173
- ✅ You can register/login
- ✅ You can book appointments
- ✅ Emails are received
- ✅ Database shows data in H2 console

---

## 💡 Tips

1. **Keep both terminals open** - One for backend, one for frontend
2. **Check logs** - They show what's happening
3. **Use H2 console** - To verify data is saved
4. **Clear browser cache** - If seeing old data
5. **Restart if stuck** - Sometimes a fresh start helps

---

## 🆘 Still Having Issues?

1. Check `backend/build.log` for backend errors
2. Check browser console for frontend errors
3. Verify all prerequisites are installed
4. Try running in an IDE instead of command line
5. Check firewall/antivirus settings
6. Ensure ports 8080 and 5173 are not blocked

---

## 📞 Need Help?

- Check documentation in project root
- Review error messages carefully
- Search for specific error online
- Check Spring Boot and React documentation

---

**Good luck! Your MedVault application is ready to run!** 🚀

---

*For detailed features and API documentation, see README.md and API_DOCUMENTATION.md*
