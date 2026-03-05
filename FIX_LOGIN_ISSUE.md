# How to Fix Login Issue - Step by Step

## Problem
Getting "Invalid credentials or server error. Please try again." when trying to login.

## Solution Steps

### Step 1: Restart Backend in IntelliJ
1. Stop the current backend if running
2. In IntelliJ, navigate to: `backend/src/main/java/com/medvault/backend/MedVaultApplication.java`
3. Right-click → Run 'MedVaultApplication'
4. Wait for: `Started MedVaultApplication in X seconds`

### Step 2: Check Database Users
Once backend is running, open your browser and go to:
```
http://localhost:8080/api/diagnostic/users
```

You should see a list of users. If you see 0 users or an error, the database wasn't seeded properly.

### Step 3: Test Password Verification
Open Postman or use browser console to test:
```
POST http://localhost:8080/api/diagnostic/test-password
Content-Type: application/json

{
  "email": "michael.smith@example.com",
  "password": "password123"
}
```

This will tell you if the password matches.

### Step 4: Reset Passwords (If Needed)
If passwords don't match, reset them:
```
POST http://localhost:8080/api/diagnostic/reset-passwords
```

This will reset all test user passwords to their default values.

### Step 5: Try Login Again
Now try logging in with:

**Patient:**
- Email: `michael.smith@example.com`
- Password: `password123`

**Doctor:**
- Email: `dr.roberts@medvault.com`
- Password: `secureDoc!`

## Alternative: Delete Database and Restart

If the above doesn't work, try a fresh database:

1. Stop the backend
2. Delete the database file: `backend/medvaultdb.mv.db` (if it exists)
3. Restart the backend
4. The database will be recreated with fresh seed data

## Quick Test Commands

### Check if backend is running:
```bash
curl http://localhost:8080/api/diagnostic/users
```

### Test patient login:
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"michael.smith@example.com","password":"password123"}'
```

### Test doctor login:
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"dr.roberts@medvault.com","password":"secureDoc!"}'
```

## What Changed

I've made the following improvements:

1. **Better Error Handling**: Login endpoint now provides more specific error messages
2. **Diagnostic Endpoints**: Added `/api/diagnostic/*` endpoints to help troubleshoot
3. **Password Reset**: Can reset test user passwords without restarting

## Test Credentials Reference

### Patients
| Email | Password | Name |
|-------|----------|------|
| michael.smith@example.com | password123 | Michael Smith |
| sarah.jenkins@example.com | password123 | Sarah Jenkins |

### Doctors
| Email | Password | Name | Specialty |
|-------|----------|------|-----------|
| dr.roberts@medvault.com | secureDoc! | Dr. Emily Roberts | Cardiology |
| dr.chen@medvault.com | secureDoc! | Dr. Wei Chen | Neurology |

## Still Not Working?

Check IntelliJ console for errors. Common issues:

1. **Port already in use**: Another process is using port 8080
2. **Database locked**: H2 database file is locked by another process
3. **Maven dependencies**: Run `mvn clean install` in backend folder
4. **Java version**: Ensure you're using Java 17 or higher

## Next Steps After Login Works

Once login is working, you can:
1. Book appointments as a patient
2. Approve/reject appointments as a doctor
3. Test the email notification system
4. Complete consultations
5. View medical records

All email notifications will be sent to the configured email addresses based on appointment status changes!
