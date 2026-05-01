# 🚀 Personal Portfolio — Full Stack

A modern, full-stack portfolio website built with HTML/CSS/JS (frontend) and Node.js + Express + PostgreSQL (backend).

---

## 📁 Project Structure

```
portfolio/
├── frontend/              # Static frontend (HTML, CSS, JS)
│   ├── index.html         # Main page
│   ├── css/
│   │   └── style.css      # All styles
│   └── js/
│       └── main.js        # Interactivity & API calls
│
├── backend/               # Node.js/Express API
│   ├── server.js          # Entry point
│   ├── routes/
│   │   ├── projects.js    # CRUD for projects
│   │   ├── contact.js     # Contact form + email
│   │   └── skills.js      # Skills endpoint
│   ├── config/
│   │   └── database.js    # PostgreSQL pool
│   ├── package.json
│   └── .env.example       # ← copy to .env
│
└── database/
    └── schema.sql         # Full DB schema + seed data
```

---

## ⚡ Quick Start

### 1. Clone & Install

```bash
git clone https://github.com/yourusername/portfolio.git
cd portfolio/backend
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
# Edit .env with your database credentials and email settings
```

### 3. Set Up Database

```bash
# Create PostgreSQL database
createdb portfolio_db

# Run schema (creates tables + seeds sample data)
psql -U postgres -d portfolio_db -f ../database/schema.sql
```

### 4. Start the Server

```bash
# Development (with hot reload)
npm run dev

# Production
npm start
```

### 5. Open the Frontend

Open `frontend/index.html` directly in your browser, or serve it:

```bash
# Quick static server (Python)
cd frontend && python3 -m http.server 3000

# Or with Node
npx serve frontend -p 3000
```

---

## 🗄️ Database (PostgreSQL)

### Tables
| Table | Description |
|---|---|
| `projects` | Portfolio projects with stack, links, category |
| `skills` | Skills with proficiency percentages |
| `contact_messages` | Submitted contact form messages |

### Quick DB Commands
```bash
# View all projects
psql $DATABASE_URL -c "SELECT id, title, category FROM projects;"

# Add a project
curl -X POST http://localhost:5000/api/projects \
  -H "Content-Type: application/json" \
  -d '{"title":"My App","description":"Cool app","category":"fullstack","stack":["React","Node.js"]}'
```

---

## 🌐 API Endpoints

### Projects
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/projects` | List all projects |
| GET | `/api/projects?category=fullstack` | Filter by category |
| GET | `/api/projects/:id` | Single project |
| POST | `/api/projects` | Create project |
| PUT | `/api/projects/:id` | Update project |
| DELETE | `/api/projects/:id` | Delete project |

### Contact
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/contact` | Submit contact form |
| GET | `/api/contact` | List messages (admin) |

### Other
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Health check |
| GET | `/api/skills` | List skills by category |

---

## 📧 Email Setup (Contact Form)

1. Use a Gmail account
2. Enable **2-Factor Authentication**
3. Generate an **App Password**: Google Account → Security → App Passwords
4. Set in `.env`:
   ```
   EMAIL_USER=your@gmail.com
   EMAIL_PASS=your-16-char-app-password
   EMAIL_TO=where-to-receive@gmail.com
   ```

---

## 🚀 Deployment

### Option A: Vercel (Frontend) + Railway (Backend + DB)

**Frontend → Vercel:**
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy frontend folder
cd frontend && vercel --prod
```

**Backend → Railway:**
1. Go to [railway.app](https://railway.app)
2. New Project → Deploy from GitHub
3. Add PostgreSQL plugin
4. Set environment variables in Railway dashboard
5. Run schema: connect to DB and paste `database/schema.sql`

**Update `API_BASE` in `frontend/js/main.js`:**
```js
const API_BASE = 'https://your-railway-app.up.railway.app/api';
```

---

### Option B: Heroku (Full Stack)

```bash
# Install Heroku CLI
brew install heroku/brew/heroku

# Login and create app
heroku login
heroku create your-portfolio-name

# Add PostgreSQL
heroku addons:create heroku-postgresql:mini

# Set environment variables
heroku config:set NODE_ENV=production
heroku config:set EMAIL_USER=your@gmail.com
heroku config:set EMAIL_PASS=your-app-password

# Deploy
git push heroku main

# Run database schema
heroku pg:psql < database/schema.sql
```

Create a `Procfile` in root:
```
web: cd backend && node server.js
```

---

### Option C: Render (Free Tier)

1. Push to GitHub
2. [render.com](https://render.com) → New Web Service → Connect repo
3. Build command: `cd backend && npm install`
4. Start command: `cd backend && node server.js`
5. Add PostgreSQL database in Render dashboard
6. Copy `DATABASE_URL` to environment variables

---

### Option D: Netlify (Frontend Only)

For a pure static version (no backend):
```bash
cd frontend && netlify deploy --prod --dir=.
```
The frontend has built-in fallback data and will work without the API.

---

## 🛠️ Customization

### Update Personal Info
Edit `frontend/index.html`:
- Name, title, location, email
- Social links
- About section text
- Stats numbers

### Add Your Projects
Either edit the database directly or use the API:
```bash
curl -X POST http://localhost:5000/api/projects \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Your Project",
    "description": "What it does",
    "category": "fullstack",
    "stack": ["React", "Node.js", "PostgreSQL"],
    "emoji": "🚀",
    "demo_url": "https://yourproject.com",
    "github_url": "https://github.com/you/project"
  }'
```

### Change Color Scheme
Edit CSS variables in `frontend/css/style.css`:
```css
:root {
  --accent: #c8a96e;        /* Gold → change to your color */
  --bg: #0a0a0a;            /* Background */
  --text: #f0ede8;          /* Text color */
}
```

---

## 🔒 Security Notes

- Never commit `.env` to git (it's in `.gitignore`)
- Rate limiting is enabled on all API routes
- Contact form is limited to 5 submissions/hour per IP
- Input validation on all endpoints
- Helmet.js sets secure HTTP headers

---

## 📄 License

MIT — free to use and modify for your own portfolio.
