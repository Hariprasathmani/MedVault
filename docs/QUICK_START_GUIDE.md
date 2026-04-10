# MedVault - Quick Start Guide

## 🚀 Get Started in 5 Minutes

### Prerequisites
- Java 17 or higher
- Node.js 18 or higher
- Maven 3.6 or higher
- Git

---

## Step 1: Start the Backend

```bash
cd backend
mvn clean install
mvn spring-boot:run
```

The backend will start on `http://localhost:8080`

### Verify Backend is Running
- Open browser: `http://localhost:8080/h2-console`
- JDBC URL: `jdbc:h2:file:./medvaultdb`
- Username: `sa`
- Password: (leave empty)

---

## Step 2: Start the Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend will start on `http://localhost:5173`

---

## Step 3: Access the Application

Open your browser and go to: `http://localhost:5173`

---

## 🎭 Demo Accounts

### Patient Account
- **Email**: `patient@test.com`
- **Password**: `password123`

### Doctor Account
- **Email**: `doctor@test.com`
- **Password**: `password123`

**Note**: If these accounts don't exist, register new accounts using the registration page.

---

## 📋 Testing the Complete Workflow

### As a Patient:

1. **Register/Login**
   - Go to `/register` or `/login`
   - Use email and password

2. **Book an Appointment**
   - Navigate to "Book Appointment"
   - Search for a doctor
   - Select date and time slot
   - Choose consultation type (In-person or Video)
   - Click "Confirm Booking"
   - Check your email for confirmation

3. **View Appointments**
   - Navigate to "My Appointments"
   - See your pending appointment
   - Wait for doctor approval

4. **Upload Medical Record**
   - Navigate to "Medical Records"
   - Click "Upload New Record"
   - Fill in details and upload file
   - Record is encrypted automatically

5. **View Health Insights**
   - Navigate to "Dashboard"
   - Click "Health Insights" tab
   - View personalized health recommendations

### As a Doctor:

1. **Login**
   - Use doctor credentials

2. **View Appointment Requests**
   - Navigate to "Appointment Requests"
   - See pending requests from patients

3. **Approve Appointment**
   - Click approve button
   - Patient receives email notification

4. **View Today's Appointments**
   - Navigate to "Today's Appointments"
   - See all approved appointments

5. **Start Consultation**
   - Click "Start Consultation"
   - Enter diagnosis
   - Add clinical notes
   - Prescribe medications
   - Click "Complete Consultation"

6. **View Consultation History**
   - Navigate to "Consultation History"
   - See all completed consultations

7. **View Shared Records**
   - Navigate to "Shared Records"
   - View medical records shared by patients

---

## 🔧 Troubleshooting

### Backend Issues

**Problem**: Port 8080 already in use
```bash
# Find process using port 8080
netstat -ano | findstr :8080  # Windows
lsof -i :8080                 # Mac/Linux

# Kill the process
taskkill /PID <PID> /F        # Windows
kill -9 <PID>                 # Mac/Linux
```

**Problem**: Database connection error
- Check `application.properties`
- Verify H2 database file exists
- Delete `medvaultdb.mv.db` and restart to reset database

**Problem**: Email not sending
- Check email credentials in `application.properties`
- Verify Gmail app password is correct
- Check spam folder

### Frontend Issues

**Problem**: Port 5173 already in use
```bash
# Change port in vite.config.js
server: {
  port: 3000  // Use different port
}
```

**Problem**: API connection error
- Verify backend is running on port 8080
- Check `frontend/src/utils/api.js` baseURL
- Check browser console for CORS errors

**Problem**: Login not working
- Clear browser cache and cookies
- Check backend logs for errors
- Verify user exists in database

---

## 📊 Database Management

### View Database
1. Start backend
2. Open `http://localhost:8080/h2-console`
3. Connect with:
   - JDBC URL: `jdbc:h2:file:./medvaultdb`
   - Username: `sa`
   - Password: (empty)

### Reset Database
```bash
cd backend
rm medvaultdb.mv.db
mvn spring-boot:run
```

### Seed Test Data
The application automatically seeds test data on startup:
- 2 patients
- 2 doctors
- Sample appointments
- Sample medical records

---

## 🔐 Security Notes

### For Development
- Default credentials are in `application.properties`
- H2 console is enabled for debugging
- CORS allows all origins

### For Production
- Move credentials to environment variables
- Disable H2 console
- Restrict CORS to specific domain
- Use MySQL/PostgreSQL instead of H2
- Enable HTTPS
- Add rate limiting

---

## 📝 Common Tasks

### Create New User
```bash
# Use the registration page
# Or use diagnostic endpoint
POST http://localhost:8080/api/auth/register
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "PATIENT",
  "otp": "123456"
}
```

### Reset Password
```bash
# Use diagnostic endpoint
POST http://localhost:8080/api/diagnostic/reset-passwords
```

### View All Users
```bash
GET http://localhost:8080/api/diagnostic/users
```

---

## 🎯 Feature Testing Checklist

### Patient Features
- [ ] Register new account
- [ ] Login with credentials
- [ ] View dashboard
- [ ] Book appointment
- [ ] View appointments
- [ ] Cancel appointment
- [ ] Upload medical record
- [ ] Download medical record
- [ ] Grant doctor access to record
- [ ] Rate completed consultation
- [ ] View health insights
- [ ] View analytics

### Doctor Features
- [ ] Login with doctor credentials
- [ ] View dashboard
- [ ] View appointment requests
- [ ] Approve appointment
- [ ] Reject appointment
- [ ] View today's appointments
- [ ] Start consultation
- [ ] Enter diagnosis and notes
- [ ] Prescribe medications
- [ ] Complete consultation
- [ ] View consultation history
- [ ] View shared records
- [ ] Manage availability

---

## 📧 Email Testing

### Check Email Delivery
1. Book an appointment
2. Check patient email for confirmation
3. Check doctor email for notification
4. Approve appointment
5. Check patient email for approval
6. Complete consultation
7. Check patient email for completion

### Email Templates
- Appointment booking confirmation
- New appointment notification (to doctor)
- Appointment approved
- Appointment rejected
- Appointment cancelled
- Consultation completed

---

## 🐛 Debug Mode

### Enable Debug Logging
Add to `application.properties`:
```properties
logging.level.com.medvault=DEBUG
logging.level.org.springframework.web=DEBUG
```

### View SQL Queries
Already enabled in `application.properties`:
```properties
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.format_sql=true
```

### Frontend Debug
Open browser console (F12) to see:
- API requests
- State changes
- Error messages

---

## 🎓 Learning Resources

### Spring Boot
- [Official Documentation](https://spring.io/projects/spring-boot)
- [Spring Security](https://spring.io/projects/spring-security)
- [Spring Data JPA](https://spring.io/projects/spring-data-jpa)

### React
- [Official Documentation](https://react.dev)
- [React Router](https://reactrouter.com)
- [Axios](https://axios-http.com)

### Healthcare Standards
- [HIPAA Compliance](https://www.hhs.gov/hipaa)
- [HL7 FHIR](https://www.hl7.org/fhir)

---

## 💡 Tips & Best Practices

### Development
- Use debug endpoints for testing
- Check browser console for errors
- Monitor backend logs
- Use H2 console to verify data
- Test email delivery

### Code Quality
- Follow naming conventions
- Add comments for complex logic
- Write unit tests
- Use proper error handling
- Validate all inputs

### Security
- Never commit credentials
- Use environment variables
- Validate all user inputs
- Encrypt sensitive data
- Log security events

---

## 🆘 Getting Help

### Check Documentation
- `API_DOCUMENTATION.md` - API reference
- `TESTING_GUIDE.md` - Testing instructions
- `PROJECT_COMPLETE_STATUS_AND_FIXES.md` - Feature list
- `APPOINTMENT_BOOKING_FIX.md` - Appointment troubleshooting

### Common Issues
1. **Appointments not showing**: Restart backend, check repository queries
2. **Email not sending**: Verify Gmail app password
3. **Login failing**: Check password, verify user exists
4. **File upload failing**: Check file size (max 50MB)
5. **CORS errors**: Verify backend is running

---

## 🎉 Success!

If you can:
- ✅ Register and login
- ✅ Book an appointment
- ✅ Receive email notifications
- ✅ Approve appointments as doctor
- ✅ Complete consultations
- ✅ Upload medical records

**Congratulations! Your MedVault application is working perfectly!** 🎊

---

## 📞 Next Steps

1. Explore all features
2. Test different user flows
3. Customize the UI
4. Add your own features
5. Deploy to production

**Happy coding!** 💻

---

*For detailed feature documentation, see PROJECT_COMPLETE_STATUS_AND_FIXES.md*
