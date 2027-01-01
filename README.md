

\<div align="center">

# ⚡ CodeArena

### Code. Compete. Grow.

\<img src="[https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=22&pause=1000&color=B8F36B&center=true&vCenter=true&width=650&lines=Think.+Build.+Outperform.;Practice+Coding.+Improve+Your+Skills.;Solve+Problems.+Compete.+Grow.;Your+Journey+to+Become+a+Better+Developer](https://readme-typing-svg.demolab.com?font=Fira+Code\&weight=600\&size=22\&pause=1000\&color=B8F36B\&center=true\&vCenter=true\&width=650\&lines=Think.+Build.+Outperform.;Practice+Coding.+Improve+Your+Skills.;Solve+Problems.+Compete.+Grow.;Your+Journey+to+Become+a+Better+Developer)." alt="Animated typing text" />

\<br/>

A competitive programming and developer learning platform built to help programmers practice coding, solve challenges, participate in contests, and track their growth.

\<br/>



\


\<br/>


\


\</div>

---

## 🚀 About CodeArena

**CodeArena** is a competitive programming and developer learning platform designed to create an engaging environment for programmers to improve their problem-solving abilities.

Inspired by modern coding platforms, CodeArena combines coding practice, competitive programming, progress tracking, and administration into one platform.

Our goal is to make coding practice more accessible, structured, and competitive.

### 🎯 Our Vision

- Improve programming and problem-solving skills.
- Provide an organized coding practice environment.
- Encourage healthy competition through contests.
- Help students track their coding journey.
- Build a community of developers and learners.

---

## ✨ Key Features

### 👨‍💻 Student Platform

- Secure student authentication.
- Email and password login.
- Google authentication integration.
- Personalized student dashboard.
- Coding problem exploration.
- Problem difficulty categorization.
- Contest participation modules.
- Submission and performance tracking.
- Global leaderboard.
- Student profile management.

### 🛡️ Admin Dashboard

- Dedicated administrator authentication.
- Admin dashboard and analytics.
- Student management.
- Problem management.
- Contest management.
- Submission monitoring.
- Moderation interface.
- System health monitoring.
- Admin profile and settings.
- Platform management tools.

### ⚙️ Backend & Security

- RESTful API architecture.
- FastAPI backend.
- JWT-based authentication.
- Access and refresh token handling.
- Role-based authorization.
- Google OAuth integration for students.
- CSRF protection.
- CORS configuration.
- PostgreSQL database integration.
- Redis and background task infrastructure.
- API documentation through Swagger UI.

### 🧠 Coding & Learning Environment

- Competitive programming workflow.
- Code editor integration using Monaco Editor.
- Problem and test-case management.
- Programming language configuration.
- Code execution infrastructure.
- Submission result processing.

---

## 🛠️ Technology Stack

\<table> \<tr> \<td width="50%" valign="top">

### 🎨 Frontend

- React
- JavaScript
- Vite
- React Router
- Axios
- Framer Motion
- Lucide React
- Monaco Editor
- Three.js

\</td>
\<td width="50%" valign="top">

### ⚡ Backend

- Python
- FastAPI
- SQLAlchemy
- Pydantic
- Alembic
- JWT Authentication
- OAuth 2.0
- REST APIs

\</td>
\</tr>
\<tr>
\<td width="50%" valign="top">

### 🗄️ Database & Infrastructure

- PostgreSQL
- Redis
- Celery
- Docker
- Alembic Migrations

\</td>
\<td width="50%" valign="top">

### 🔧 Development Tools

- Git
- GitHub
- VS Code
- Swagger UI
- Jupyter Notebook
- Postman

\</td>
\</tr>
\</table>

---

## 🏗️ Project Architecture

```text
CodeArena/
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   └── v1/
│   │   ├── core/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── services/
│   │   └── utils/
│   │
│   ├── alembic/
│   ├── tests/
│   └── requirements.txt
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   └── styles/
│   │
│   └── package.json
│
├── .gitignore
├── README.md
└── .env.example
```

---

## 👥 User Roles

| Role          | Responsibilities                                                               |
| :------------ | :----------------------------------------------------------------------------- |
| 👨‍🎓 Student | Practice problems, participate in contests, manage profile and track progress. |
| 🛡️ Admin     | Manage students, problems, contests, submissions and platform operations.      |

---

## 💻 Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/FarhanaTaj20/CodeArena.git
cd CodeArena
```

### 2. Backend Setup

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment.

**Windows:**

```powershell
.venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Configure your backend environment variables using the provided `.env.example` as a reference.

Start the backend:

```bash
uvicorn app.main:app --reload
```

Backend API:

```text
http://localhost:8000
```

Swagger API Documentation:

```text
http://localhost:8000/docs
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend development server:

```text
http://localhost:5173
```

### 4. Database Configuration

Configure PostgreSQL and the required database credentials in your backend environment file.

Configure Redis and other required services according to your local environment.

---

## 🔐 Security

CodeArena incorporates security-focused backend functionality, including:

- JWT authentication.
- Role-based access control.
- Password-based authentication.
- Google OAuth for student accounts.
- CSRF protection.
- Secure cookie configuration.
- Environment-based application settings.
- CORS restrictions.

**Never commit your actual `.env` file, database passwords, OAuth secrets, or JWT secrets to GitHub.**

---

## 📈 Project Development

CodeArena is under active development.

| Module                       | Development                   |
| :--------------------------- | :---------------------------- |
| Frontend foundation          | Implemented                   |
| Student authentication       | Implemented                   |
| Student dashboard            | Implemented                   |
| Admin dashboard              | Implemented                   |
| Admin management interfaces  | Under integration and testing |
| Backend REST APIs            | Implemented and evolving      |
| Competitive coding execution | Under development             |
| Contests and leaderboards    | Ongoing development           |
| Deployment                   | Planned                       |

---

## 🔮 Future Enhancements

- Real-time coding competitions.
- Advanced code evaluation and execution.
- More programming language support.
- Detailed performance analytics.
- Personalized learning recommendations.
- Discussion and collaboration features.
- Enhanced student achievement system.
- Cloud deployment and scalability improvements.

---

## 🤝 Contributors

CodeArena is developed as a collaborative project.

\<table>
\<tr>
\<td align="center">
\<a href="[https://github.com/himanthn65-svg](https://github.com/himanthn65-svg)">
\<img src="[https://github.com/himanthn65-svg.png](https://github.com/himanthn65-svg.png)" width="100px;" alt="Himanth"/>
\<br />
\<b>Himanth\</b>
\</a>
\<br />
\<sub>Developer\</sub>
\</td>
\<td align="center">
\<a href="[https://github.com/FarhanaTaj20](https://github.com/FarhanaTaj20)">
\<img src="[https://github.com/FarhanaTaj20.png](https://github.com/FarhanaTaj20.png)" width="100px;" alt="Farhana"/>
\<br />
\<b>FarhanaTaj20\</b>
\</a>
\<br />
\<sub>Collaborator\</sub>
\</td>
\</tr>
\</table>

Contributions, ideas, and feedback are welcome!

---

## 🌟 Support

If you find CodeArena interesting, consider giving this repository a ⭐ on GitHub.

Your support motivates us to keep building and improving!

---

\<div align="center">

### ⚡ CodeArena

**Think. Build. Outperform.**

*Code. Compete. Grow.*

\<br/>

\<img src="[https://capsule-render.vercel.app/api?type=waving&color=0\:B8F36B,100:12191D&height=120&section=footer](https://capsule-render.vercel.app/api?type=waving\&color=0\:B8F36B,100:12191D\&height=120\&section=footer)" width="100%" alt="Animated footer"/>

\</div>

