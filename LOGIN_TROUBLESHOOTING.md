# Login Troubleshooting Guide

## Test Credentials

The database is seeded with the following test users:

### Patient Accounts
1. **Email**: `michael.smith@example.com`  
   **Password**: `password123`  
   **Role**: Patient

2. **Email**: `sarah.jenkins@example.com`  
   **Password**: `password123`  
   **Role**: Patient

### Doctor Accounts
1. **Email**: `dr.roberts@medvault.com`  
   **Password**: `secureDoc!`  
   **Role**: Doctor  
   **Specialty**: Cardiology

2. **Email**: `dr.chen@medvault.com`  
   **Password**: `secureDoc!`  
   **Role**: Doctor  
   **Specialty**: Neurology

## Common Issues & Solutions

### Issue 1: "Invalid credentials or server error"

**Possible Causes:**
1. Backend is not running
2. Database not initialized
3. Wrong credentials
4. Password encoding mismatch

**Solutions:**

#### A. Verify Backend is Running
1. Check IntelliJ console for Spring Boot startup logs
2. Look for: `Started MedVaultApplication in X seconds`
3. Backend should be on: `http://localhost:8080`

#### B. Check Database Initialization
1. Look for these logs in IntelliJ console:
   ```
   --- Realistic Patients Seeded ---
   --- Realistic Doctors Seeded ---
   ```
2. If not present, the database seeder didn't run

#### C. Test Backend Directly
Open browser or Postman and test:
```
POST http://localhost:8080/api/auth/login
Content-Type: application/json

{
  "email": "michael.smith@example.com",
  "password": "password123"
}
```

### Issue 2: CORS Errors

**Symptoms:**
- Network errors in browser console
- "Access-Control-Allow-Origin" errors

**Solution:**
- Verify frontend is running on `http://localhost:5173`
- Check SecurityConfig allows this origin

### Issue 3: Database Connection Issues

**Symptoms:**
- Backend crashes on startup
- "Unable to connect to database" errors

**Solution:**
Check `application.properties` for database configuration:
```properties
spring.datasource.url=jdbc:h2:mem:medvault
spring.datasource.driverClassName=org.h2.Driver
spring.jpa.hibernate.ddl-auto=create-drop
```

### Issue 4: JWT Token Issues

**Symptoms:**
- Login succeeds but redirects fail
- "Not authenticated" errors after login

**Solution:**
1. Check browser localStorage for `medvault_user`
2. Verify JWT secret is configured in `application.properties`:
   ```properties
   medvault.app.jwtSecret=yourSecretKey
   medvault.app.jwtExpirationMs=86400000
   ```

## Testing Steps

### 1. Test Patient Login
1. Go to: `http://localhost:5173/login`
2. Select "Patient" role
3. Enter:
   - Email: `michael.smith@example.com`
   - Password: `password123`
4. Click "Login as Patient"
5. Should redirect to `/dashboard`

### 2. Test Doctor Login
1. Go to: `http://localhost:5173/login`
2. Select "Doctor" role
3. Enter:
   - Email: `dr.roberts@medvault.com`
   - Password: `secureDoc!`
4. Click "Login as Doctor"
5. Should redirect to `/doctor/dashboard`

## Backend Logs to Check

When you try to login, check IntelliJ console for:

### Successful Login:
```
Successfully sent OTP email to...
User registered successfully
Login successful
```

### Failed Login:
```
User Not Found with email: xxx
Bad credentials
Authentication failed
```

## Quick Fix Checklist

- [ ] Backend running in IntelliJ (port 8080)
- [ ] Frontend running (port 5173)
- [ ] Database seeder logs visible in console
- [ ] Using correct test credentials
- [ ] No CORS errors in browser console
- [ ] JWT secret configured in application.properties

## Still Having Issues?

### Check Backend Console
Look for any red error messages or stack traces in IntelliJ console

### Check Browser Console
1. Open Developer Tools (F12)
2. Go to Console tab
3. Look for network errors or authentication failures

### Check Network Tab
1. Open Developer Tools (F12)
2. Go to Network tab
3. Try logging in
4. Check the `/api/auth/login` request
5. Look at the response status and body

### Database Reset
If database seems corrupted:
1. Stop the backend
2. Delete the H2 database file (if using file-based H2)
3. Restart the backend
4. Database will be recreated with seed data

## Contact Information

If issues persist, check:
- Backend console logs in IntelliJ
- Browser console errors
- Network tab for API responses
- Ensure all dependencies are installed (`mvn clean install`)
