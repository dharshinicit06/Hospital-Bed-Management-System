# Hospital Bed Management System - Setup Guide

## 🚀 Quick Start Guide

### Step 1: Clone/Open Project
```bash
cd "c:\Users\darsh\OneDrive\Desktop\Bed Management"
```

### Step 2: Database Setup

1. Open MySQL and create the database:
```sql
CREATE DATABASE bed_management;
USE bed_management;
-- Run your SQL schema files here
```

2. Configure database credentials in `backend/.env`

### Step 3: Backend Installation & Run

```bash
cd backend
npm install
node server.js
```

**Expected Output:**
```
✅ MySQL Connected Successfully
✅ Database Connected Successfully ✅
Server running on port 5000
```

### Step 4: Frontend Installation & Run

```bash
cd "frontend/bed queue"
npm install
npm run dev
```

**Expected Output:**
```
✅ VITE v8.0.13 ready in 893 ms
✅ Local: http://localhost:5174/
```

> Production build output is created in `frontend/bed queue/dist`. That folder is generated and should not be manually edited.

### Step 5: Access Application

- **Frontend URL**: http://localhost:5174/
- **Backend API**: http://localhost:5000/api
- **Default Login**: 
  - Username: `testadmin`
  - Password: `test123`

---

## 🔧 Configuration

### Database Configuration (backend/.env)

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=Mysql@123
DB_NAME=bed_management
PORT=5000
JWT_SECRET=bedmanagement_secret_key_123
JWT_EXPIRES_IN=1d
```

### Frontend API Configuration (src/api/api.js)

```javascript
const API = axios.create({
  baseURL: "http://localhost:5000/api",
});
```

---

## 📦 Dependencies

### Frontend Dependencies
```json
{
  "react": "^19.2.6",
  "react-dom": "^19.2.6",
  "react-router-dom": "^7.15.1",
  "axios": "^1.x.x"
}
```

### Backend Dependencies
```json
{
  "express": "^5.2.1",
  "mysql2": "^3.22.3",
  "jsonwebtoken": "^9.0.3",
  "bcryptjs": "^3.0.3",
  "cors": "^2.8.6",
  "dotenv": "^17.4.2"
}
```

---

## ✅ Verification Checklist

### Frontend Verification
- [ ] All pages load without errors
- [ ] Navigation works (Sidebar + Navbar)
- [ ] API calls return data
- [ ] Forms submit successfully
- [ ] Responsive design works

### Backend Verification
- [ ] Server starts without errors
- [ ] Database connection is successful
- [ ] All APIs respond with 200 status
- [ ] JWT authentication works
- [ ] CORS is properly configured

### Database Verification
- [ ] Database is created
- [ ] Tables are created
- [ ] Required foreign key constraints are present
- [ ] Application schema is initialized

---

## 🧪 Testing APIs

### Test 1: Backend Health Check
```bash
curl http://localhost:5000/
```
**Expected**: `Backend is running successfully!`

### Test 2: Dashboard Stats
```bash
curl -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  http://localhost:5000/api/dashboard/stats
```

### Test 3: Get All Patients
```bash
curl -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  http://localhost:5000/api/patients/all
```

### Test 4: Get All Beds
```bash
curl -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  http://localhost:5000/api/beds/all
```

---

## 🐛 Troubleshooting

### Issue: "Port 5173 already in use"
**Solution**: 
```bash
# Option 1: Kill the process using the port
# Option 2: Let Vite automatically use port 5174
```

### Issue: "Cannot connect to MySQL"
**Solution**: 
1. Verify MySQL is running
2. Check DB credentials in `.env`
3. Ensure database exists

### Issue: "API returns 401 Unauthorized"
**Solution**: 
1. Check JWT token in localStorage
2. Verify token hasn't expired
3. Login again if needed

### Issue: "CORS error"
**Solution**: 
1. Verify CORS middleware is enabled in backend
2. Check API baseURL in frontend
3. Ensure backend is running on correct port

---

## 📊 Database Setup SQL

Create tables (if not exists):

```sql
-- Create database
CREATE DATABASE IF NOT EXISTS bed_management;
USE bed_management;

-- Create Admin table
CREATE TABLE IF NOT EXISTS hospital_admin (
  adminId INT PRIMARY KEY AUTO_INCREMENT,
  adminName VARCHAR(100) NOT NULL,
  username VARCHAR(50) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create Patient table
CREATE TABLE IF NOT EXISTS patient (
  patientId INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  phone VARCHAR(15),
  gender VARCHAR(10),
  age INT,
  address VARCHAR(255),
  registrationDate TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Add more tables as per schema...
```

---

## 🚀 Deployment

### Frontend Deployment (Vercel/Netlify)
1. Build: `npm run build`
2. Deploy `dist` folder
3. Update API baseURL for production

### Backend Deployment (Heroku/AWS)
1. Set environment variables
2. Run migrations
3. Start server

---

## 📈 Performance Tips

1. **Database**: Enable query caching
2. **Frontend**: Use React.memo for components
3. **Backend**: Implement pagination for large datasets
4. **API**: Add response compression
5. **Security**: Implement rate limiting

---

## 🔒 Security Considerations

- ✅ JWT authentication implemented
- ✅ Password hashing with bcryptjs
- ✅ CORS protection
- ✅ Input validation needed
- ⚠️ Need to add rate limiting
- ⚠️ Need to add SQL injection prevention

---

## 📝 Development Notes

### Code Style
- React components: Functional + Hooks
- Naming: camelCase for variables, PascalCase for components
- CSS: BEM naming convention
- Backend: Controller/Routes separation

### Git Workflow
1. Create feature branch: `git checkout -b feature/name`
2. Commit changes: `git commit -m "description"`
3. Push to origin: `git push origin feature/name`
4. Create pull request

---

## 🎓 Learning Resources

- React Documentation: https://react.dev
- Express.js: https://expressjs.com
- MySQL: https://dev.mysql.com/doc
- JWT: https://jwt.io

---


