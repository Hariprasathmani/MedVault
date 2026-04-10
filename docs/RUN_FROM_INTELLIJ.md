# 🚀 How to Run MedVault from IntelliJ IDEA

## Quick Start Guide

### Step 1: Start Backend (Spring Boot)

1. **Open IntelliJ IDEA**
2. **Open the project** (if not already open)
3. **Navigate to**: `backend/src/main/java/com/medvault/backend/MedVaultApplication.java`
4. **Right-click** on `MedVaultApplication.java`
5. **Select**: "Run 'MedVaultApplication.main()'"
6. **Wait** for the console to show: `Started MedVaultApplication in X seconds`
7. **Backend is ready** at: `http://localhost:8080`

### Step 2: Start Frontend (React + Vite)

**Option A: From IntelliJ Terminal**
1. Click on "Terminal" tab at the bottom of IntelliJ
2. Run these commands:
   ```bash
   cd frontend
   npm run dev
   ```
3. Frontend will start at: `http://localhost:5173`

**Option B: From Windows Command Prompt**
1. Open Command Prompt
2. Navigate to your project:
   ```bash
   cd "C:\Users\kudar\OneDrive\Desktop\Medvault Project"
   cd frontend
   npm run dev
   ```
3. Frontend will start at: `http://localhost:5173`

### Step 3: Access the Application

1. **Open your browser**
2. **Go to**: `http://localhost:5173`
3. **Login with test accounts**:
   - **Patient**: `kudarakmuralikarthik@gmail.com` / `Karthik@583`
   - **Doctor**: `krishna@yopmail.com` / `Krishna@123`

---

## ✅ Verification

### Backend Running Successfully:
You should see in the console:
```
Started MedVaultApplication in X.XXX seconds (JVM running for X.XXX)
```

### Frontend Running Successfully:
You should see in the terminal:
```
VITE v5.x.x  ready in XXX ms

➜  Local:   http://localhost:5173/
➜  Network: use --host to expose
```

---

## 🛑 How to Stop

### Stop Backend:
- Click the red "Stop" button in IntelliJ console
- Or press `Ctrl + F2`

### Stop Frontend:
- In the terminal, press `Ctrl + C`
- Type `Y` when asked to terminate

---

## 🔧 Troubleshooting

### Backend won't start:
- Make sure port 8080 is not in use
- Check if Java is installed: `java -version`
- Reload Maven project: Right-click `pom.xml` → Maven → Reload Project

### Frontend won't start:
- Make sure Node.js is installed: `node -v`
- Install dependencies: `npm install` (in frontend folder)
- Make sure port 5173 is not in use

### Can't access the application:
- Make sure both backend AND frontend are running
- Check the URLs: Backend (8080), Frontend (5173)
- Clear browser cache and try again

---

## 📝 Test Accounts

### Patient Account:
- Email: `kudarakmuralikarthik@gmail.com`
- Password: `Karthik@583`

### Doctor Accounts:
- Email: `krishna@yopmail.com` / Password: `Krishna@123`
- Email: `shiva@yopmail.com` / Password: `Shiva@123`

---

## 🎉 You're All Set!

Your MedVault application should now be running successfully!

**Backend**: http://localhost:8080
**Frontend**: http://localhost:5173

Enjoy testing your project! 🚀
