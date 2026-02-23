# ⚡ Quick Reference Cheatsheet

## 🌐 Your Deployment URLs (fill in after deploying)
| What | URL |
|------|-----|
| Backend (Render) | https://__________________.onrender.com |
| Frontend (Vercel) | https://__________________.vercel.app |

---

## 🗄️ MongoDB Atlas Setup Checklist
- [ ] Created account at mongodb.com
- [ ] Created FREE M0 cluster
- [ ] Created database user (saved username + password!)
- [ ] Added Network Access: 0.0.0.0/0
- [ ] Copied connection string (replaced <password>)

## ⚙️ Backend (Render) Environment Variables
```
MONGODB_URI = mongodb+srv://USER:PASS@cluster.mongodb.net/leave_management?...
JWT_SECRET  = [at least 32 random characters]
FRONTEND_URL = https://your-app.vercel.app
NODE_ENV    = production
```

## 🖥️ Frontend (Vercel) Environment Variables
```
VITE_API_URL = https://your-backend.onrender.com
```

---

## 🚀 Deploy Commands (run from each folder)

### Backend
```bash
git init
git add .
git commit -m "deploy"
git remote add origin https://github.com/USERNAME/leave-management-backend.git
git branch -M main
git push -u origin main
```

### Frontend
```bash
git init
git add .
git commit -m "deploy"
git remote add origin https://github.com/USERNAME/leave-management-frontend.git
git branch -M main
git push -u origin main
```

---

## 🧪 Test Endpoints
- Health: `GET /health` → should return `{"status":"OK"}`
- Register: `POST /api/auth/register`
- Login: `POST /api/auth/login`
- Get Leaves: `GET /api/leaves` (needs Authorization header)

---

## 🔧 Update App (after changes)
```bash
git add .
git commit -m "your change description"
git push origin main
# Auto-deploys! Wait 2-3 minutes.
```
