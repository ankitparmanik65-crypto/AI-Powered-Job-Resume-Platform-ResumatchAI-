# 🚀 ResuMatch AI

> **AI-Powered Resume & Job Matching Platform** — Built with React, Node.js, MongoDB, and Groq AI

![Status](https://img.shields.io/badge/Status-Live-success)
![License](https://img.shields.io/badge/License-MIT-blue)
![Node](https://img.shields.io/badge/Node.js-18+-green)
![React](https://img.shields.io/badge/React-18+-61DAFB)

---

## 📖 Table of Contents

- [About the Project](#-about-the-project)
- [Live Demo](#-live-demo)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Architecture](#-architecture)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)
- [API Endpoints](#-api-endpoints)
- [Project Structure](#-project-structure)
- [Screenshots](#-screenshots)
- [Deployment](#-deployment)
- [Contributing](#-contributing)
- [License](#-license)
- [Contact](#-contact)

---

## 🎯 About the Project

**ResuMatch AI** is a full-stack, AI-powered platform that revolutionizes the job search and recruitment process. It combines resume parsing, AI-driven feedback, intelligent job matching, and real-time notifications to create a seamless experience for both **candidates** and **recruiters**.

### 🎯 Problem Solved

Traditional job hunting is broken:
- ❌ Candidates don't know why their resume gets rejected
- ❌ Recruiters receive hundreds of irrelevant applications
- ❌ No intelligent matching between candidates and jobs
- ❌ No personalized feedback or upskilling guidance

### 💡 Our Solution

ResuMatch AI provides:
- ✅ **AI-powered resume analysis** with detailed feedback
- ✅ **ATS scoring** to optimize resumes for screening systems
- ✅ **Smart job matching** using skills + AI
- ✅ **AI interview preparation** with role-specific questions
- ✅ **AI cover letter generation** in seconds
- ✅ **Real-time notifications** for applications and status updates
- ✅ **Analytics dashboards** for actionable insights

---

## ✨ Features

### 👤 For Candidates

- 📄 **Resume Upload & Parsing** — Upload PDF/DOC/DOCX, auto-extract skills, experience, education
- 🤖 **AI Resume Feedback** — Groq AI analyzes resume and provides:
  - Overall score (0-100)
  - Strengths, weaknesses, suggestions
  - Skill gap analysis
  - Formatting and content feedback
- 🎯 **ATS Score** — Applicant Tracking System compatibility score
- 💼 **Smart Job Matching** — AI-powered match score against each job
- 📋 **Application Tracking** — Track all applications with status updates
- ⭐ **Save Jobs** — Bookmark jobs for later
- 🎤 **AI Interview Prep** — Role-specific questions with sample answers
- ✍️ **AI Cover Letter Generator** — Personalized letters in 5 tones, 3 lengths
- 📊 **Analytics Dashboard** — Application trends, ATS progress, skill insights
- 📢 **Updates & Alerts** — Personalized dashboard for actionable updates
- 🌙 **Dark Mode** — Toggle between light and dark themes
- 📱 **Mobile Responsive** — Works perfectly on all devices

### 🏢 For Recruiters

- 📝 **Post Jobs** — Rich job posting with skills, requirements, benefits
- ✏️ **Edit/Delete Jobs** — Full control over your listings
- 📋 **Manage Applications** — View, filter, and update candidate statuses
- 🎯 **Candidate Matching** — See best-fit candidates for each job
- 📊 **Analytics Dashboard** — Job performance, hiring funnel, top skills
- 🔔 **Real-time Notifications** — Get notified instantly on new applications
- 📢 **Updates & Alerts** — Actionable recruiter updates
- 👤 **Company Profile** — Build your employer brand

### 🚀 AI-Powered Features

| Feature | AI Provider | Description |
|---------|-------------|-------------|
| Resume Feedback | Groq (GPT-OSS 120B) | Detailed analysis with scores |
| Job Matching | Groq | Skill + description matching |
| Cover Letter | Groq | Personalized, 5 tones |
| Interview Questions | Groq | 15 questions, 5 categories |
| Skill Extraction | Custom Parser | 50+ common skills |
| Learning Recommendations | Groq | Courses + career paths |

### 🔔 Real-Time Features

- **Socket.IO** powered live notifications
- Application status updates delivered instantly
- New application alerts for recruiters
- Online user tracking

---

## 🛠️ Tech Stack

### Frontend
| Technology | Purpose |
|------------|---------|
| **React 18** | UI Library |
| **Vite** | Build Tool |
| **React Router v6** | Client-side routing |
| **Axios** | HTTP client |
| **Socket.IO Client** | Real-time communication |
| **Recharts** | Data visualization |
| **React Hot Toast** | Notifications |
| **CSS3 + CSS Variables** | Styling + Theming |

### Backend
| Technology | Purpose |
|------------|---------|
| **Node.js 18+** | Runtime |
| **Express.js** | Web framework |
| **MongoDB + Mongoose** | Database |
| **JWT** | Authentication |
| **Bcrypt** | Password hashing |
| **Multer** | File uploads |
| **PDF-Parse** | PDF text extraction |
| **Socket.IO** | WebSocket server |
| **Cookie-Parser** | Cookie management |
| **Helmet** | Security headers |
| **CORS** | Cross-origin resource sharing |

### AI & Services
| Service | Purpose |
|---------|---------|
| **Groq AI** | LLM API (GPT-OSS 120B) |
| **MongoDB Atlas** | Cloud database |

### DevOps
| Tool | Purpose |
|------|---------|
| **GitHub** | Version control |
| **Render** | Backend hosting |
| **Vercel** | Frontend hosting |
| **MongoDB Atlas** | Database hosting |

---

## 🏗️ Architecture

```
┌──────────────────────────────────────────────────────────┐
│                    CLIENT (React + Vite)                  │
│  ┌────────────────────────────────────────────────────┐  │
│  │  Pages: Dashboard, Jobs, Resume, Profile, etc.     │  │
│  │  Components: Navbar, Notifications, Charts, etc.   │  │
│  │  Context: AuthContext, SocketContext, ThemeContext │  │
│  └────────────────────────────────────────────────────┘  │
└──────────────────┬───────────────────────────────────────┘
                   │ HTTP (Axios) + WebSocket (Socket.IO)
                   │
┌──────────────────▼───────────────────────────────────────┐
│                  SERVER (Node + Express)                  │
│  ┌────────────────────────────────────────────────────┐  │
│  │  Routes → Controllers → Models                     │  │
│  │  Middleware: Auth, Upload, Error Handler           │  │
│  │  Services: Groq AI, Resume Parser                  │  │
│  │  Socket.IO: Real-time notifications                │  │
│  └────────────────────────────────────────────────────┘  │
└──────────────────┬───────────────────────────────────────┘
                   │
    ┌──────────────┼──────────────┬────────────────┐
    │              │              │                │
┌───▼────┐   ┌────▼────┐   ┌─────▼─────┐   ┌──────▼──────┐
│MongoDB │   │  Groq   │   │  File     │   │  Socket.IO  │
│ Atlas  │   │   AI    │   │  Uploads  │   │  (Real-time)│
└────────┘   └─────────┘   └───────────┘   └─────────────┘
```

---

## 🚀 Getting Started

### Prerequisites

Make sure you have:
- **Node.js** v18+ ([Download](https://nodejs.org/))
- **npm** or **yarn**
- **MongoDB Atlas** account ([Sign up free](https://www.mongodb.com/cloud/atlas))
- **Groq API Key** ([Get free key](https://console.groq.com/))
- **Git** installed

### 📦 Installation

#### 1️⃣ Clone the Repository

```bash
git clone https://github.com/ankitparmanik65-crypto/resumatch-ai.git
cd resumatch-ai
```

#### 2️⃣ Setup Backend

```bash
cd Backend
npm install
```

Create `.env` file in `Backend/` folder:

```env
PORT=5000
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/resumatch-ai?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key_here
GROQ_API_KEY=gsk_xxxxxxxxxxxxxxxxxxxxxxxxxxxx
NODE_ENV=development
```

Run the backend:

```bash
npm run dev
```

Backend runs on `http://localhost:5000`

#### 3️⃣ Setup Frontend

Open a **new terminal**:

```bash
cd frontend
npm install
```

Create `.env` file in `frontend/` folder:

```env
VITE_API_URL=http://localhost:5000
```

Run the frontend:

```bash
npm run dev
```

Frontend runs on `http://localhost:5173`

#### 4️⃣ Seed Demo Jobs (Optional)

```bash
cd Backend
npm run seed
```

This adds **77 realistic jobs** from top companies (Google, Microsoft, Amazon, etc.)

### 🎉 You're All Set!

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 🔐 Environment Variables

### Backend (`Backend/.env`)

| Variable | Description | Example |
|----------|-------------|---------|
| `PORT` | Server port | `5000` |
| `MONGO_URI` | MongoDB connection string | `mongodb+srv://...` |
| `JWT_SECRET` | Secret key for JWT signing | `your_secret_key` |
| `GROQ_API_KEY` | Groq AI API key | `gsk_xxxxx` |
| `NODE_ENV` | Environment | `development` / `production` |

### Frontend (`frontend/.env`)

| Variable | Description | Example |
|----------|-------------|---------|
| `VITE_API_URL` | Backend API URL | `http://localhost:5000` |

---

## 📡 API Endpoints

### 🔐 Authentication (`/api/auth`)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/register` | Register new user | ❌ |
| POST | `/login` | Login user | ❌ |
| GET | `/me` | Get current user | ✅ |
| POST | `/logout` | Logout user | ✅ |

### 📄 Resume (`/api/resume`)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/upload` | Upload resume | ✅ |
| GET | `/` | Get resume details | ✅ |
| DELETE | `/` | Delete resume | ✅ |
| POST | `/feedback` | Get AI feedback | ✅ |
| POST | `/learning` | Learning recommendations | ✅ |

### 💼 Jobs (`/api/jobs`)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/` | Get all jobs (with filters) | ❌ |
| GET | `/search` | Search jobs | ❌ |
| GET | `/:id` | Get single job | ❌ |
| POST | `/` | Create job | 🔒 Recruiter |
| GET | `/recruiter/my-jobs` | Get recruiter's jobs | 🔒 Recruiter |
| PUT | `/:id` | Update job | 🔒 Recruiter |
| DELETE | `/:id` | Delete job | 🔒 Recruiter |

### 🎯 Matching (`/api/match`)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/:jobId` | Get job match score | ✅ |
| GET | `/all` | Get all matches | ✅ |
| GET | `/ats` | Get ATS score | ✅ |

### 📋 Applications (`/api/applications`)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/save/:jobId` | Save job | ✅ |
| DELETE | `/save/:jobId` | Unsave job | ✅ |
| GET | `/saved` | Get saved jobs | ✅ |
| POST | `/apply/:jobId` | Apply to job | ✅ |
| GET | `/my` | Get my applications | ✅ |
| GET | `/job/:jobId` | Get job applications | 🔒 Recruiter |
| PUT | `/:id/status` | Update status | 🔒 Recruiter |

### 🎤 Interview (`/api/interview`)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/generate` | Generate interview questions | ✅ |
| GET | `/recent` | Recent questions | ✅ |

### ✍️ Cover Letter (`/api/cover-letter`)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/generate` | Generate cover letter | ✅ |
| GET | `/history` | Cover letter history | ✅ |

### 📊 Dashboard (`/api/dashboard`)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/candidate` | Candidate stats | ✅ |
| GET | `/recruiter` | Recruiter stats | 🔒 Recruiter |

### 📈 Analytics (`/api/analytics`)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/candidate` | Candidate analytics | ✅ |
| GET | `/recruiter` | Recruiter analytics | 🔒 Recruiter |

### 🔔 Notifications (`/api/notifications`)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/` | Get notifications | ✅ |
| PUT | `/:id/read` | Mark as read | ✅ |
| PUT | `/read-all` | Mark all read | ✅ |
| DELETE | `/:id` | Delete notification | ✅ |
| DELETE | `/` | Clear all | ✅ |

### 📢 Updates (`/api/updates`)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/` | Get personalized updates | ✅ |

---

## 📁 Project Structure

```
AI-Powered Job & Resume Platform (resumatch-ai)/
│
├── Backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js                 # MongoDB connection
│   │   │   └── multer.js             # File upload config
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── resumeController.js
│   │   │   ├── jobController.js
│   │   │   ├── matchController.js
│   │   │   ├── applicationController.js
│   │   │   ├── dashboardController.js
│   │   │   ├── analyticsController.js
│   │   │   ├── notificationController.js
│   │   │   ├── interviewController.js
│   │   │   ├── coverLetterController.js
│   │   │   ├── updatesController.js
│   │   │   └── userController.js
│   │   ├── data/
│   │   │   └── jobsData.json         # 77 seed jobs
│   │   ├── middleware/
│   │   │   └── auth.js               # JWT middleware
│   │   ├── models/
│   │   │   ├── User.js
│   │   │   ├── Job.js
│   │   │   ├── Application.js
│   │   │   └── Notification.js
│   │   ├── routes/
│   │   │   ├── index.js
│   │   │   ├── authRoutes.js
│   │   │   ├── resumeRoutes.js
│   │   │   ├── jobRoutes.js
│   │   │   ├── matchRoutes.js
│   │   │   ├── applicationRoutes.js
│   │   │   ├── dashboardRoutes.js
│   │   │   ├── analyticsRoutes.js
│   │   │   ├── notificationRoutes.js
│   │   │   ├── interviewRoutes.js
│   │   │   ├── coverLetterRoutes.js
│   │   │   ├── updatesRoutes.js
│   │   │   └── userRoutes.js
│   │   ├── scripts/
│   │   │   └── seedJobs.js           # Seed script
│   │   ├── services/
│   │   │   ├── resumeParser.js       # PDF parsing
│   │   │   └── groqaiService.js      # AI integration
│   │   ├── socket/
│   │   │   └── socketHandler.js      # Socket.IO setup
│   │   ├── utils/
│   │   │   └── jwt.js                # JWT helpers
│   │   └── server.js                 # Main server file
│   ├── uploads/                      # Resume files (gitignored)
│   ├── .env                          # Environment vars (gitignored)
│   ├── .env.example                  # Template
│   └── package.json
│
├── frontend/
│   ├── public/
│   │   ├── favicon.svg
│   │   └── logo.svg
│   ├── src/
│   │   ├── api/
│   │   │   └── axios.js              # Axios config
│   │   ├── components/
│   │   │   ├── auth/
│   │   │   │   ├── Login.jsx
│   │   │   │   ├── Register.jsx
│   │   │   │   └── Auth.css
│   │   │   └── common/
│   │   │       ├── Navbar.jsx
│   │   │       ├── Footer.jsx
│   │   │       ├── NotificationBell.jsx
│   │   │       ├── ThemeToggle.jsx
│   │   │       ├── LoadingSpinner.jsx
│   │   │       ├── EmptyState.jsx
│   │   │       └── Skeleton.jsx
│   │   ├── context/
│   │   │   ├── AuthContext.jsx
│   │   │   ├── SocketContext.jsx
│   │   │   └── ThemeContext.jsx
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── ResumeUpload.jsx
│   │   │   ├── Jobs.jsx
│   │   │   ├── JobDetail.jsx
│   │   │   ├── SavedJobs.jsx
│   │   │   ├── MyApplications.jsx
│   │   │   ├── Profile.jsx
│   │   │   ├── Analytics.jsx
│   │   │   ├── Updates.jsx
│   │   │   ├── InterviewPrep.jsx
│   │   │   ├── CoverLetter.jsx
│   │   │   ├── RecruiterDashboard.jsx
│   │   │   ├── PostJob.jsx
│   │   │   └── EditJob.jsx
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── vite.config.js
│   ├── .env                          # Environment vars (gitignored)
│   └── package.json
│
├── .gitignore
├── README.md
└── LICENSE
```


---
## 🧪 Testing

### Backend Testing
```bash
cd Backend
npm test
```

###
---

## 🎯 Roadmap

### ✅ Completed
- [x] Authentication (JWT + Cookies)
- [x] Resume upload + parsing
- [x] AI resume feedback
- [x] Job CRUD
- [x] Job matching + ATS score
- [x] Application tracking
- [x] Real-time notifications
- [x] Analytics dashboard
- [x] Dark mode
- [x] Mobile responsive
- [x] AI interview prep
- [x] AI cover letter generator
- [x] Updates & alerts
- [x] 77 seed jobs

### 🔮 Future Features
- [ ] Email notifications (Nodemailer)
- [ ] Forgot password
- [ ] Resume PDF export
- [ ] PWA (installable app)
- [ ] Video resume upload
- [ ] Company pages
- [ ] Social features (feed, follow)
- [ ] Multi-language support
- [ ] Mobile app (React Native)
- [ ] Premium subscription

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. **Fork** the repository
2. **Create** your feature branch (`git checkout -b feature/AmazingFeature`)
3. **Commit** your changes (`git commit -m 'Add some AmazingFeature'`)
4. **Push** to the branch (`git push origin feature/AmazingFeature`)
5. **Open** a Pull Request

### Coding Guidelines
- Follow **ESLint** rules
- Write **meaningful commit messages**
- Add **comments** for complex logic
- Test **before** submitting PR

---

## 📄 License

Distributed under the **MIT License**. See `LICENSE` file for more information.

```
MIT License

Copyright (c) 2026 ResuMatch AI

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.
```

---

### 👨‍💻 Developer
- **Name:** Ankit Parmanik
- **Email:** ankitparmanik65@gmail.com
- **LinkedIn:** https://www.linkedin.com/in/ankit-parmanik-bb0579402/
- **GitHub:** https://github.com/ankitparmanik65-crypto
- **Portfolio:** https://portfolio-red-zeta-15.vercel.app/

### 🌐 Project Links
- **Live Demo:** [resumatch-ai.vercel.app](https://resumatch-ai.vercel.app)
- **GitHub Repo:** [github.com/ankitparmanik65-crypto/resumatch-ai](https://github.com/ankitparmanik65-crypto/resumatch-ai)
- **Issues:** [github.com/ankitparmanik65-crypto/resumatch-ai/issues](https://github.com/ankitparmanik65-crypto/resumatch-ai/issues)

---

## 🙏 Acknowledgments

- **Groq** — For providing free, fast AI API
- **MongoDB Atlas** — For free cloud database
- **Vercel** — For free frontend hosting
- **Render** — For free backend hosting
- **React Community** — For amazing tools and libraries
- **All contributors** — For making this project better

---

## ⭐ Show Your Support

If you found this project helpful, please give it a **⭐ star** on GitHub!

It helps others discover the project and motivates us to keep improving it.


<div align="center">

**Built with ❤️ using MERN and Groq AI**

**[⬆ Back to Top](#-resumatch-ai)**

</div>