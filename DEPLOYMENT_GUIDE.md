# 🚀 Complete Deployment Guide: Leave Management System
## For Total Beginners — Every Step Explained!

---

## 📋 Table of Contents
1. [What We're Building & Where We're Deploying](#overview)
2. [Folder Structure Explained](#structure)
3. [Step 1: Set Up MongoDB Atlas (Free Cloud Database)](#mongodb)
4. [Step 2: Push Backend to GitHub](#github-backend)
5. [Step 3: Deploy Backend to Render.com (Free)](#render)
6. [Step 4: Push Frontend to GitHub](#github-frontend)
7. [Step 5: Deploy Frontend to Vercel (Free)](#vercel)
8. [Step 6: Connect Frontend to Backend](#connect)
9. [Testing Everything Works](#testing)
10. [Troubleshooting Common Errors](#troubleshooting)

---

## 🗺️ OVERVIEW: What Are We Doing? {#overview}

Your app has 3 parts that need different homes:

```
YOUR APP
├── 🗄️  DATABASE  → MongoDB Atlas (stores all your data)
│                    FREE TIER: 512 MB storage
│
├── ⚙️  BACKEND   → Render.com (runs your Express/Node.js server)
│   (server.js)      FREE TIER: unlimited deployments
│
└── 🖥️  FRONTEND  → Vercel (serves your React website to users)
    (React app)      FREE TIER: unlimited projects
```

**How they talk to each other:**
```
User's Browser → Vercel (React) → Render (Express API) → MongoDB Atlas
```

---

## 📁 FOLDER STRUCTURE {#structure}

After unzipping, your folder looks like this:
```
leave-management-deployment/
├── backend/                  ← Your Node.js/Express server
│   ├── server.js             ← Main entry point
│   ├── package.json          ← Dependencies list
│   ├── .env.example          ← Template for your secrets
│   ├── .gitignore            ← Files NOT to upload to GitHub
│   ├── middleware/
│   │   └── auth.js           ← JWT authentication check
│   ├── models/
│   │   ├── User.js           ← User database schema
│   │   └── Leave.js          ← Leave database schema
│   └── routes/
│       ├── auth.js           ← Login/Register endpoints
│       ├── leaves.js         ← Leave CRUD endpoints
│       └── users.js          ← User management endpoints
│
└── frontend/                 ← Your React app
    ├── index.html            ← HTML entry point
    ├── vite.config.js        ← Build configuration
    ├── vercel.json           ← Vercel routing configuration
    ├── package.json          ← Dependencies list
    ├── .env.example          ← Template for environment variables
    ├── .gitignore            ← Files NOT to upload
    └── src/
        ├── main.jsx          ← React app entry
        ├── App.jsx           ← Routing setup
        ├── index.css         ← Global styles
        ├── services/
        │   └── api.js        ← All API calls
        └── pages/
            ├── Login.jsx
            ├── Register.jsx
            ├── Dashboard.jsx
            ├── ApplyLeave.jsx
            ├── LeaveHistory.jsx
            └── AdminPanel.jsx
```

---

## 🗄️ STEP 1: Set Up MongoDB Atlas (Your Free Cloud Database) {#mongodb}

**What is MongoDB Atlas?**
Think of it as renting a space in a huge data center to store all your app's data (users, leave requests, etc.) for FREE.

### 1.1 — Create Account
1. Go to: **https://www.mongodb.com/cloud/atlas**
2. Click **"Try Free"**
3. Sign up with your email (or Google)
4. Verify your email

### 1.2 — Create a Free Cluster
1. After logging in, click **"Build a Database"**
2. Choose **"M0 FREE"** (the free tier — 512MB storage)
3. Pick a cloud provider (AWS/Google Cloud — doesn't matter, pick any)
4. Pick a region **closest to you** (reduces loading time)
5. Give your cluster a name (e.g., `LeaveManagementCluster`)
6. Click **"Create"** — wait ~2 minutes for it to set up

### 1.3 — Create a Database User (like a password for your DB)
1. In the left sidebar, click **"Database Access"**
2. Click **"Add New Database User"**
3. Choose **"Password"** authentication
4. Set username: `leaveadmin` (or anything you like)
5. Set password: Click **"Autogenerate Secure Password"** — **COPY AND SAVE THIS PASSWORD!**
6. Under "Built-in Role", select **"Atlas Admin"**
7. Click **"Add User"**

### 1.4 — Allow Network Access (Who Can Connect)
1. In the left sidebar, click **"Network Access"**
2. Click **"Add IP Address"**
3. Click **"Allow Access from Anywhere"** — this adds `0.0.0.0/0`
   > ⚠️ This allows any server to connect. It's okay for learning, but for production you'd restrict to Render's IPs.
4. Click **"Confirm"**

### 1.5 — Get Your Connection String
1. In the left sidebar, click **"Database"**
2. Click **"Connect"** on your cluster
3. Click **"Drivers"**
4. Select **"Node.js"** and version **"5.5 or later"**
5. Copy the connection string — it looks like:
   ```
   mongodb+srv://leaveadmin:<password>@cluster0.abc123.mongodb.net/?retryWrites=true&w=majority
   ```
6. **Replace `<password>`** with the password you saved earlier
7. Add the database name before the `?`:
   ```
   mongodb+srv://leaveadmin:YOUR_PASSWORD@cluster0.abc123.mongodb.net/leave_management?retryWrites=true&w=majority
   ```
8. **Save this string** — you'll need it in Step 3!

---

## 📤 STEP 2: Push Backend to GitHub {#github-backend}

**Why GitHub?** Render.com deploys your app by reading it directly from GitHub. It's like connecting your code storage to your server hosting.

### 2.1 — Install Git (if you haven't)
- Windows: Download from https://git-scm.com/download/win
- Mac: Run `git --version` in Terminal, it'll prompt to install
- Verify: Open a terminal and type `git --version`

### 2.2 — Create GitHub Account
- Go to https://github.com and sign up (free)

### 2.3 — Create GitHub Repository for Backend
1. On GitHub, click the **"+"** icon → **"New repository"**
2. Name it: `leave-management-backend`
3. Make it **Public** (required for free Render deployment)
4. ❌ Do NOT check "Add README" (we'll push our own files)
5. Click **"Create repository"**

### 2.4 — Copy the Backend Folder
Open your terminal (Command Prompt on Windows, Terminal on Mac/Linux):

```bash
# 1. Navigate to the backend folder
# Replace the path with where you unzipped the files!
cd /path/to/leave-management-deployment/backend

# Example on Windows:
# cd C:\Users\YourName\Downloads\leave-management-deployment\backend

# Example on Mac:
# cd ~/Downloads/leave-management-deployment/backend
```

### 2.5 — Create Your .env File
```bash
# Create a copy of the example (for your local development)
# On Mac/Linux:
cp .env.example .env

# On Windows (Command Prompt):
copy .env.example .env
```

Now open the `.env` file in a text editor and fill it in:
```env
MONGODB_URI=mongodb+srv://leaveadmin:YOUR_PASSWORD@cluster0.xxx.mongodb.net/leave_management?retryWrites=true&w=majority
JWT_SECRET=mySuper$ecretKey123ChangeThisToSomethingRandom456!
FRONTEND_URL=https://leave-management.vercel.app
PORT=5000
NODE_ENV=production
```

> ⚠️ The `.gitignore` file ensures `.env` is NEVER uploaded to GitHub!

### 2.6 — Upload to GitHub
```bash
# Initialize git in this folder
git init

# Stage all files (the .gitignore automatically excludes .env and node_modules)
git add .

# Create your first commit (snapshot of your code)
git commit -m "Initial backend deployment"

# Connect to your GitHub repository
# REPLACE with your actual GitHub username!
git remote add origin https://github.com/YOUR_USERNAME/leave-management-backend.git

# Push (upload) to GitHub
git branch -M main
git push -u origin main
```

If GitHub asks for your password, use a **Personal Access Token**:
1. Go to GitHub → Settings → Developer Settings → Personal Access Tokens → Tokens (classic)
2. Click "Generate new token"
3. Check "repo" scope
4. Copy the token and use it as your password

✅ **Check**: Go to `https://github.com/YOUR_USERNAME/leave-management-backend` — you should see all your files there!

---

## ⚙️ STEP 3: Deploy Backend to Render.com {#render}

**What is Render?** A cloud platform that runs your Node.js server 24/7 for free.

### 3.1 — Create Render Account
1. Go to **https://render.com**
2. Sign up with GitHub (recommended — easier connection)

### 3.2 — Create a New Web Service
1. Click **"New +"** → **"Web Service"**
2. Connect your GitHub account if not already connected
3. Find and select your `leave-management-backend` repository
4. Click **"Connect"**

### 3.3 — Configure the Service
Fill in these settings:

| Setting | Value |
|---------|-------|
| **Name** | `leave-management-api` (or anything) |
| **Region** | Choose closest to you |
| **Branch** | `main` |
| **Runtime** | `Node` |
| **Build Command** | `npm install` |
| **Start Command** | `npm start` |
| **Instance Type** | **Free** |

### 3.4 — Add Environment Variables
⚠️ **This is critical!** Your server needs these secrets but they're not in GitHub.

Scroll down to **"Environment Variables"** and add these one by one:

| Key | Value |
|-----|-------|
| `MONGODB_URI` | Your MongoDB connection string from Step 1.5 |
| `JWT_SECRET` | A long random string (min 32 chars) |
| `FRONTEND_URL` | Leave as `*` for now (update after Vercel deploy) |
| `NODE_ENV` | `production` |

**How to add each variable:**
1. Click **"Add Environment Variable"**
2. Enter the Key name
3. Enter the Value
4. Repeat for each variable

### 3.5 — Deploy!
1. Click **"Create Web Service"**
2. Render will start building your app — this takes 2-5 minutes
3. Watch the logs for any errors
4. Look for: `✅ MongoDB Connected Successfully` and `🚀 Server running on port ...`

### 3.6 — Get Your Backend URL
Once deployed, you'll see a URL like:
```
https://leave-management-api.onrender.com
```

**Test it!** Open this in your browser:
```
https://leave-management-api.onrender.com/health
```

You should see:
```json
{"status": "OK", "message": "Leave Management API is running!"}
```

🎉 **Backend is live!** Save this URL — you'll need it for the frontend.

> 💡 **Note:** Free Render services "sleep" after 15 minutes of no traffic. First request after sleeping takes 30-60 seconds. This is normal on free tier!

---

## 📤 STEP 4: Push Frontend to GitHub {#github-frontend}

### 4.1 — Create Frontend Repository on GitHub
1. On GitHub, click **"+"** → **"New repository"**
2. Name it: `leave-management-frontend`
3. Make it **Public**
4. ❌ Do NOT add README
5. Click **"Create repository"**

### 4.2 — Create Environment File
```bash
# Navigate to frontend folder
cd /path/to/leave-management-deployment/frontend

# Create .env.local (for local development only, never uploaded)
# On Mac/Linux:
cp .env.example .env.local

# On Windows:
copy .env.example .env.local
```

Open `.env.local` and set:
```env
VITE_API_URL=https://leave-management-api.onrender.com
```
(Use your actual Render URL from Step 3.6)

### 4.3 — Upload Frontend to GitHub
```bash
# Make sure you're in the frontend folder
cd /path/to/leave-management-deployment/frontend

# Initialize git
git init

# Stage all files (.gitignore excludes .env.local, node_modules, dist)
git add .

# Commit
git commit -m "Initial frontend deployment"

# Connect to your new frontend repo
git remote add origin https://github.com/YOUR_USERNAME/leave-management-frontend.git

# Push
git branch -M main
git push -u origin main
```

---

## 🖥️ STEP 5: Deploy Frontend to Vercel {#vercel}

**What is Vercel?** The best free platform for deploying React apps. Deploys in seconds!

### 5.1 — Create Vercel Account
1. Go to **https://vercel.com**
2. Sign up with GitHub (makes connecting repos easy)

### 5.2 — Import Your Project
1. On the Vercel dashboard, click **"Add New..."** → **"Project"**
2. Find `leave-management-frontend` in the list
3. Click **"Import"**

### 5.3 — Configure Project Settings
Vercel automatically detects Vite projects! Verify these settings:

| Setting | Value |
|---------|-------|
| **Framework Preset** | Vite (auto-detected) |
| **Build Command** | `npm run build` |
| **Output Directory** | `dist` |
| **Install Command** | `npm install` |

### 5.4 — Add Environment Variables
Click **"Environment Variables"** and add:

| Name | Value |
|------|-------|
| `VITE_API_URL` | `https://leave-management-api.onrender.com` |

> ⚠️ **Important:** In Vite, ALL environment variables must start with `VITE_` to be accessible in the browser!

### 5.5 — Deploy!
1. Click **"Deploy"**
2. Wait ~1-2 minutes
3. You'll see confetti when it's done! 🎉

Your frontend URL will be something like:
```
https://leave-management-frontend.vercel.app
```

---

## 🔗 STEP 6: Connect Frontend ↔ Backend {#connect}

Now you need to tell the backend to accept requests from your Vercel URL.

### 6.1 — Update Backend's FRONTEND_URL
1. Go to **Render.com** → Your service → **"Environment"**
2. Find `FRONTEND_URL`
3. Change it from `*` to your actual Vercel URL:
   ```
   https://leave-management-frontend.vercel.app
   ```
4. Click **"Save Changes"**
5. Render will automatically redeploy — wait ~2 minutes

---

## 🧪 TESTING EVERYTHING WORKS {#testing}

### Test 1: Backend API Health Check
Open: `https://leave-management-api.onrender.com/health`
Expected: `{"status":"OK","message":"Leave Management API is running!"}`

### Test 2: Frontend Loads
Open: `https://leave-management-frontend.vercel.app`
Expected: Login page appears

### Test 3: Register a User
1. Click "Register here"
2. Fill in all fields
3. Click "Create Account"
4. Expected: Redirected to Dashboard

### Test 4: Apply for Leave
1. Click "Apply Leave" in navbar
2. Fill the form
3. Submit
4. Check: Leave appears in "My Leaves" tab

### Test 5: Admin Approves Leave
1. Register a second account with role "admin"
2. Login as admin
3. Click "Admin Panel"
4. Find the pending leave and click "Approve"

### Test 6: Check MongoDB Data
1. Go to MongoDB Atlas
2. Click "Browse Collections"
3. You should see `users` and `leaves` collections with your data!

---

## 🔧 TROUBLESHOOTING COMMON ERRORS {#troubleshooting}

### ❌ "Cannot connect to MongoDB"
**Cause:** Wrong connection string or IP not whitelisted
**Fix:**
- Double-check your `MONGODB_URI` in Render environment variables
- In MongoDB Atlas → Network Access, make sure `0.0.0.0/0` is added
- Check username/password are correct (no special characters without encoding)

### ❌ "CORS error" in browser console
**Cause:** Backend not allowing requests from frontend domain
**Fix:**
- Update `FRONTEND_URL` in Render to match your exact Vercel URL
- Make sure there's no trailing slash: `https://app.vercel.app` ✅ not `https://app.vercel.app/` ❌
- Redeploy backend after changing the variable

### ❌ Backend URL returns 404
**Cause:** Route doesn't exist or server crashed
**Fix:**
- Check Render logs for error messages
- Make sure your `start` script in package.json is `node server.js`
- Verify all files were pushed to GitHub

### ❌ "Page Not Found" on Vercel after refreshing
**Cause:** React Router needs the `vercel.json` rewrite rule
**Fix:**
- Make sure `vercel.json` file exists in your frontend folder:
  ```json
  {"rewrites": [{"source": "/(.*)", "destination": "/index.html"}]}
  ```
- Redeploy frontend

### ❌ "VITE_API_URL is undefined" 
**Cause:** Environment variable not set in Vercel
**Fix:**
- In Vercel → Project → Settings → Environment Variables
- Add `VITE_API_URL` with your Render backend URL
- Redeploy (go to Deployments → Redeploy)

### ❌ Render service is slow (30-60 second delay)
**Cause:** Free Render services "sleep" after 15 minutes of inactivity
**Fix:** This is normal on free tier! First request wakes it up.
To prevent sleeping, you can use a free service like **UptimeRobot** to ping your backend every 10 minutes:
1. Go to https://uptimerobot.com (free)
2. Create monitor for: `https://leave-management-api.onrender.com/health`
3. Set interval to 10 minutes

### ❌ Git push asks for password repeatedly
**Fix:** Use a GitHub Personal Access Token instead of your password:
- GitHub → Settings → Developer Settings → Personal Access Tokens

---

## 🔄 HOW TO UPDATE YOUR APP LATER

When you make code changes:

**For Backend:**
```bash
cd /path/to/backend
git add .
git commit -m "Describe what you changed"
git push origin main
# Render auto-deploys when it detects changes!
```

**For Frontend:**
```bash
cd /path/to/frontend
git add .
git commit -m "Describe what you changed"
git push origin main
# Vercel auto-deploys when it detects changes!
```

---

## 🎉 CONGRATULATIONS!

Your Leave Management System is now live on the internet, completely FREE:

| Component | Platform | URL |
|-----------|----------|-----|
| Database | MongoDB Atlas | (internal) |
| Backend API | Render.com | https://leave-management-api.onrender.com |
| Frontend | Vercel | https://leave-management-frontend.vercel.app |

Share your frontend URL with anyone to use the app!

---

## 📚 WHAT YOU LEARNED

- Setting up a free cloud database with MongoDB Atlas
- Creating and configuring environment variables (secrets)
- Using Git to version control and push code to GitHub
- Deploying a Node.js backend to Render.com
- Deploying a React/Vite frontend to Vercel
- Connecting frontend and backend across different domains (CORS)

**You're now a deployed full-stack developer! 🚀**
