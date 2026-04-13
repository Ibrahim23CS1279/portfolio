# Mohammed Ibrahim J — Portfolio

A production-ready personal portfolio with a beautiful dark-themed frontend and a Node.js + MongoDB backend.

---

## 📁 Folder Structure

```
portfolio/
├── frontend/
│   └── portfolio.html         ← Single-file frontend (deploy to Vercel)
│
├── backend/
│   ├── server.js              ← Express API server
│   ├── package.json
│   ├── .env.example           ← Copy to .env and fill values
│   └── .gitignore
│
└── README.md
```

---

## 🚀 Quick Start

### 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env          # Fill in your MONGO_URI and EMAIL details
npm run dev                    # Starts on http://localhost:5000
```

### 2. Seed the Database

After the server is running:
```bash
curl -X POST http://localhost:5000/seed
```
This populates MongoDB with all projects and certifications.

### 3. Frontend Setup

Simply open `frontend/portfolio.html` in a browser, or serve with:
```bash
npx serve frontend/
```

To connect the frontend to your backend, update the API base URL in `portfolio.html`:
```javascript
const API_BASE = 'http://localhost:5000'; // change to your deployed backend URL
```

---

## 🌐 API Endpoints

| Method | Endpoint          | Description                      |
|--------|-------------------|----------------------------------|
| GET    | `/`               | Health check                     |
| GET    | `/projects`       | Fetch all projects                |
| POST   | `/projects`       | Add a project (admin)            |
| PUT    | `/projects/:id`   | Update a project                 |
| DELETE | `/projects/:id`   | Delete a project                 |
| GET    | `/certifications` | Fetch all certifications         |
| POST   | `/certifications` | Add a certification (admin)      |
| DELETE | `/certifications/:id` | Delete a certification       |
| POST   | `/contact`        | Send a contact message           |
| GET    | `/contact`        | View all messages (admin)        |
| POST   | `/seed`           | Seed DB with initial data        |

---

## ☁️ Deployment Guide

### Frontend → Vercel

1. Push `portfolio.html` to a GitHub repo
2. Go to [vercel.com](https://vercel.com) → New Project → Import repo
3. Framework Preset: **Other**
4. Build Command: (leave empty)
5. Output Directory: `.` (root)
6. Deploy!

Your portfolio is live at `https://your-project.vercel.app`

---

### Backend → Render

1. Push the `backend/` folder to GitHub
2. Go to [render.com](https://render.com) → New Web Service
3. Connect your GitHub repo
4. Settings:
   - **Build Command:** `npm install`
   - **Start Command:** `node server.js`
   - **Environment:** Node
5. Add Environment Variables (from your `.env`):
   - `MONGO_URI` — your MongoDB Atlas URI
   - `EMAIL_USER` — your Gmail
   - `EMAIL_PASS` — your Gmail App Password
   - `CLIENT_URL` — your Vercel frontend URL
6. Deploy!

---

### Database → MongoDB Atlas

1. Go to [cloud.mongodb.com](https://cloud.mongodb.com)
2. Create a free M0 cluster
3. Database Access → Add User (username + password)
4. Network Access → Allow from anywhere (`0.0.0.0/0`)
5. Connect → Drivers → Copy the connection string
6. Paste into your `.env` as `MONGO_URI`

---

## 📧 Gmail App Password Setup (for Nodemailer)

1. Go to your Google Account → Security
2. Enable 2-Step Verification
3. Under "How you sign in to Google" → App Passwords
4. Create new: App = Mail, Device = Other (type "Portfolio")
5. Copy the 16-character password into `.env` as `EMAIL_PASS`

---

## 🎨 Customization

### Change your contact email
In `backend/.env`:
```
EMAIL_USER=your.real.email@gmail.com
```

### Add a new project
```bash
curl -X POST http://localhost:5000/projects \
  -H "Content-Type: application/json" \
  -d '{
    "title": "My New App",
    "category": "Web Development",
    "badge": "Full Stack",
    "description": "A cool full-stack project...",
    "points": ["Feature 1", "Feature 2"],
    "techStack": ["React", "Node.js", "MongoDB"],
    "featured": true,
    "order": 3
  }'
```

### Add resume PDF
1. Name it `resume.pdf`
2. Deploy it alongside `portfolio.html`
3. Update the `downloadResume()` function to link directly to it

---

## 🔒 Security Notes

- Never commit `.env` to GitHub (add to `.gitignore`)
- Consider adding auth middleware to admin routes (POST/PUT/DELETE)
- Rate-limit the `/contact` endpoint in production

---

Built with ❤️ · Mohammed Ibrahim J · SJIT · Chennai
