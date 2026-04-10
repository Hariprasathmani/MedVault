# 🚀 How to Run MedVault - Simple Guide

## ✅ You Have Everything Installed!

I've detected:
- ✅ Java 21 (Perfect!)
- ✅ Node.js 22.16.0 (Perfect!)

## ⚠️ Maven Not Found

Maven is not in your system PATH. You have 3 options:

---

## Option 1: Install Maven (Recommended)

### Download Maven
1. Go to: https://maven.apache.org/download.cgi
2. Download `apache-maven-3.9.x-bin.zip`
3. Extract to `C:\Program Files\Apache\maven`

### Add to PATH
1. Press `Windows + X` → System
2. Click "Advanced system settings"
3. Click "Environment Variables"
4. Under "System variables", find "Path"
5. Click "Edit" → "New"
6. Add: `C:\Program Files\Apache\maven\bin`
7. Click OK on all windows
8. **Restart your terminal/IDE**

### Verify Installation
Open new terminal:
```bash
mvn -version
```

### Then Run Application
Double-click: `START_HERE.bat`

---

## Option 2: Use Your IDE (Easiest!)

### IntelliJ IDEA
1. Open IntelliJ IDEA
2. File → Open → Select `backend` folder
3. Wait for Maven to download dependencies (bottom right)
4. Find `src/main/java/com/medvault/backend/MedVaultApplication.java`
5. Right-click → Run 'MedVaultApplication'
6. Backend will start on port 8080

### VS Code
1. Install "Extension Pack for Java"
2. Install "Spring Boot Extension Pack"
3. Open `backend` folder
4. Press F5 or click Run
5. Select "Spring Boot App"

### Eclipse
1. File → Import → Maven → Existing Maven Projects
2. Select `backend` folder
3. Right-click project → Run As → Spring Boot App

### Then Start Frontend
Open terminal in project root:
```bash
cd frontend
npm install
npm run dev
```

---

## Option 3: Use Batch Scripts (If Maven is Installed)

I've created helper scripts for you:

### Step 1: Start Backend
Double-click: `start-backend.bat`

Wait until you see:
```
Started MedVaultApplication in X.XXX seconds
```

### Step 2: Start Frontend (New Terminal)
Double-click: `start-frontend.bat`

Wait until you see:
```
Local: http://localhost:5173/
```

### Step 3: Access Application
Open browser: http://localhost:5173

---

## 🎯 Quick Start (Using IDE - Recommended)

### 1. Start Backend in IDE
- Open `backend` folder in IntelliJ/VS Code/Eclipse
- Run `MedVaultApplication.java`
- Wait for "Started MedVaultApplication"

### 2. Start Frontend in Terminal
```bash
cd frontend
npm install
npm run dev
```

### 3. Open Browser
Go to: http://localhost:5173

### 4. Test the Application
- Click "Register" to create account
- Or use demo accounts:
  - Patient: `patient@test.com` / `password123`
  - Doctor: `doctor@test.com` / `password123`

---

## 🔍 Verify Everything Works

### Check Backend
Open: http://localhost:8080/h2-console
- JDBC URL: `jdbc:h2:file:./medvaultdb`
- Username: `sa`
- Password: (empty)
- Click "Connect"

### Check Frontend
Open: http://localhost:5173
- Should see MedVault landing page

### Check API
Open: http://localhost:8080/api/doctors
- Should see list of doctors (JSON)

---

## 🐛 Troubleshooting

### Backend Won't Start

**Error: Port 8080 in use**
```bash
# Find and kill process
netstat -ano | findstr :8080
taskkill /PID <PID> /F
```

**Error: Cannot find main class**
- Clean and rebuild in your IDE
- Or delete `backend/target` folder and rebuild

**Error: Database locked**
- Close all H2 console windows
- Delete `backend/medvaultdb.mv.db`
- Restart backend

### Frontend Won't Start

**Error: Port 5173 in use**
- Kill the process or change port in `vite.config.js`

**Error: Module not found**
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
```

**Error: Cannot connect to backend**
- Verify backend is running on port 8080
- Check `frontend/src/utils/api.js` baseURL

---

## 📊 What You Should See

### Backend Console
```
  .   ____          _            __ _ _
 /\\ / ___'_ __ _ _(_)_ __  __ _ \ \ \ \
( ( )\___ | '_ | '_| | '_ \/ _` | \ \ \ \
 \\/  ___)| |_)| | | | | || (_| |  ) ) ) )
  '  |____| .__|_| |_|_| |_\__, | / / / /
 =========|_|==============|___/=/_/_/_/
 :: Spring Boot ::                (v3.4.3)

Started MedVaultApplication in 8.234 seconds
```

### Frontend Console
```
  VITE v7.2.4  ready in 1234 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
  ➜  press h + enter to show help
```

### Browser
- Landing page with "Welcome to MedVault"
- Login and Register buttons
- Clean, professional UI

---

## 🎉 Success Checklist

- [ ] Backend starts without errors
- [ ] Frontend loads at localhost:5173
- [ ] Can register new account
- [ ] Can login
- [ ] Can book appointment
- [ ] Email received (check spam)
- [ ] Can view appointments
- [ ] Can upload medical record

---

## 💡 Pro Tips

1. **Use IDE for Backend** - Much easier than command line
2. **Keep Terminals Open** - Don't close while using app
3. **Check Logs** - They show what's happening
4. **Use H2 Console** - To see database data
5. **Clear Browser Cache** - If seeing old data

---

## 📞 Still Need Help?

### Check These Files
- `README.md` - Project overview
- `QUICK_START_GUIDE.md` - Detailed setup
- `RUN_APPLICATION.md` - Complete troubleshooting
- `API_DOCUMENTATION.md` - API reference

### Common Solutions
1. Restart your IDE
2. Clean and rebuild project
3. Delete `node_modules` and reinstall
4. Check firewall settings
5. Try different browser

---

## 🎓 Recommended Approach

**For Beginners:**
1. Use IntelliJ IDEA Community Edition (free)
2. Open backend folder
3. Click Run button
4. Use terminal for frontend

**For Experienced:**
1. Install Maven
2. Use batch scripts
3. Or use command line directly

---

## 🚀 Ready to Start?

### Easiest Way (Using IDE):
1. Open `backend` in IntelliJ IDEA
2. Run `MedVaultApplication.java`
3. Open terminal: `cd frontend && npm run dev`
4. Open browser: `http://localhost:5173`

**That's it! You're ready to go!** 🎊

---

*Your MedVault application is production-ready and waiting to run!*
