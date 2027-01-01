

<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&height=200&color=0:0B0F14,50:26352B,100:B8F36B&text=CodeArena&fontColor=F3F5F0&fontSize=65&fontAlignY=38&desc=Code.%20Compete.%20Grow.&descAlignY=60&descSize=20" width="100%" />

<img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=21&duration=3000&pause=900&color=B8F36B&center=true&vCenter=true&width=750&lines=Think.+Build.+Outperform.;Practice.+Compete.+Improve.;Your+Coding+Journey+Starts+Here.;Build+Skills.+Shape+Your+Future." />

<br/>

**A Competitive Programming & Developer Learning Platform**

A platform designed to help developers practice programming, solve coding challenges, participate in contests, and track their growth.

<br/>

<a href="https://github.com/FarhanaTaj20/CodeArena">
<img src="https://img.shields.io/badge/PROJECT-CodeArena-B8F36B?style=for-the-badge&labelColor=12191D" />
</a>
<img src="https://img.shields.io/badge/STATUS-Active%20Development-B8F36B?style=for-the-badge&labelColor=12191D" />
<img src="https://img.shields.io/badge/BUILT%20WITH-Python%20%7C%20React-899397?style=for-the-badge&labelColor=12191D" />

<br/><br/>

[About](#-about-codearena) •
[Features](#-key-features) •
[Tech Stack](#-technology-stack) •
[Workflow](#-system-workflow) •
[Installation](#-installation) •
[Contributors](#-contributors)

</div>

---

## 🚀 About CodeArena

**CodeArena** is a competitive programming and developer learning platform that brings coding practice, problem-solving, contests, and performance tracking together.

Inspired by modern coding platforms, CodeArena aims to provide students and developers with an engaging environment to improve their programming skills.

### 🎯 Our Mission

- Make coding practice accessible and engaging.
- Improve logical thinking and problem-solving skills.
- Encourage competitive programming.
- Help students monitor their progress.
- Create a structured learning environment for developers.

---

## ✨ Key Features

<table>
<tr>
<td width="50%" valign="top">

### 👨‍💻 Student Platform

- Secure student authentication.
- Email and password login.
- Google OAuth integration.
- Personalized dashboard.
- Coding problem exploration.
- Problem difficulty categories.
- Contest participation modules.
- Submission tracking.
- Global leaderboard.
- Student profile management.

</td>
<td width="50%" valign="top">

### 🛡️ Admin Dashboard

- Dedicated admin authentication.
- Admin analytics dashboard.
- Student management.
- Problem management.
- Contest management.
- Submission monitoring.
- Moderation interface.
- System health monitoring.
- Admin profile management.
- Platform settings.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### ⚙️ Backend & Security

- RESTful API architecture.
- JWT authentication.
- Access and refresh tokens.
- Role-based authorization.
- CSRF protection.
- CORS configuration.
- PostgreSQL integration.
- API documentation.

</td>
<td width="50%" valign="top">

### 🧠 Coding Environment

- Monaco code editor integration.
- Problem and test-case management.
- Programming language configuration.
- Code execution infrastructure.
- Submission result processing.
- Competitive programming workflow.

</td>
</tr>
</table>

---

## 🛠️ Technology Stack

<div align="center">

### 🎨 Frontend Technologies

<img src="https://skillicons.dev/icons?i=react,js,vite,html,css,threejs" />

<br/><br/>

### ⚡ Backend Technologies

<img src="https://skillicons.dev/icons?i=python,fastapi" />

<br/><br/>

### 🗄️ Database & Infrastructure

<img src="https://skillicons.dev/icons?i=postgres,redis,docker" />

<br/><br/>

### 🔧 Tools & Development

<img src="https://skillicons.dev/icons?i=git,github,vscode,postman" />

</div>

### Technology Overview

| Category | Technologies |
|---|---|
| Frontend | React, JavaScript, Vite |
| UI & Animation | Framer Motion, Lucide React, Three.js |
| Code Editor | Monaco Editor |
| Backend | Python, FastAPI |
| ORM & Validation | SQLAlchemy, Pydantic |
| Database | PostgreSQL |
| Cache & Queue | Redis, Celery |
| Migrations | Alembic |
| Authentication | JWT, OAuth 2.0 |
| Development | Git, GitHub, VS Code, Postman |

---

## 🏗️ System Architecture

CodeArena follows a frontend-backend architecture.

```mermaid
flowchart TB
    A["👨‍🎓 Student"] --> B["React Frontend"]
    C["🛡️ Administrator"] --> B

    B --> D["FastAPI REST API"]

    D --> E["Authentication & Authorization"]
    D --> F["Application Services"]

    F --> G["PostgreSQL Database"]
    F --> H["Redis"]
    F --> I["Code Execution System"]

    I --> J["Submission Results"]
    J --> D
    D --> B
```

---

## 🔄 System Workflow

```mermaid
flowchart TD
    A([Open CodeArena]) --> B{Select User Role}

    B -->|Student| C["Student Login / Google Login"]
    B -->|Admin| D["Admin Login"]

    C --> E["Student Dashboard"]
    D --> F["Admin Dashboard"]

    E --> G["Explore Coding Problems"]
    G --> H["Write Code in Editor"]
    H --> I["Submit Solution"]
    I --> J["Code Evaluation"]
    J --> K["Display Submission Result"]
    K --> L["Update Progress & Leaderboard"]

    F --> M["Manage Students"]
    F --> N["Manage Problems"]
    F --> O["Manage Contests"]
    F --> P["Monitor Platform"]
```

---

## 📂 Project Structure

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
├── .env.example
├── .gitignore
└── README.md
```

---

## 💻 Installation

### 1. Clone Repository

```bash
git clone https://github.com/FarhanaTaj20/CodeArena.git
cd CodeArena
```

### 2. Backend Setup

```bash
cd backend
python -m venv .venv
```

Activate environment:

**Windows**

```powershell
.venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Configure the environment variables using `.env.example`.

Run backend:

```bash
uvicorn app.main:app --reload
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

### 4. Local Development URLs

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend | http://localhost:8000 |
| Swagger API Docs | http://localhost:8000/docs |

### 5. Database Configuration

Configure PostgreSQL credentials and the required database settings in your backend environment file.

Configure Redis and other required services according to your development environment.

---

## 🔐 Security

CodeArena includes security-focused functionality:

- JWT-based authentication.
- Role-based access control.
- Secure password authentication.
- Google OAuth for students.
- CSRF protection.
- Secure cookie configuration.
- Environment-based configuration.
- CORS restrictions.

**Security reminder:** Never upload `.env` files, database passwords, API secrets, or authentication keys to GitHub.

---

## 📊 Development Progress

| Module | Status |
|---|---|
| Frontend foundation | Implemented |
| Student authentication | Implemented |
| Student dashboard | Implemented |
| Admin dashboard | Implemented |
| Admin management | Integration and testing |
| Backend REST APIs | Implemented and evolving |
| Code execution | Under development |
| Contests and leaderboards | Ongoing development |
| Cloud deployment | Planned |

---

## 🔮 Future Roadmap

- [ ] Advanced online code evaluation.
- [ ] Real-time coding competitions.
- [ ] Additional programming languages.
- [ ] Detailed student performance analytics.
- [ ] Personalized learning recommendations.
- [ ] Discussion and collaboration features.
- [ ] Achievement and reward system.
- [ ] Cloud deployment.

---

## 🤝 Contributors

<div align="center">

<table>
<tr>
<td align="center" width="50%">

<a href="https://github.com/himanthn65-svg">
<img src="https://github.com/himanthn65-svg.png" width="120px" alt="Himanth GitHub Profile"/>
</a>

<br/>

**Himanth**

Developer

<a href="https://github.com/himanthn65-svg">GitHub Profile</a>

</td>
<td align="center" width="50%">

<a href="https://github.com/FarhanaTaj20">
<img src="https://github.com/FarhanaTaj20.png" width="120px" alt="Farhana GitHub Profile"/>
</a>

<br/>

**FarhanaTaj20**

Collaborator

<a href="https://github.com/FarhanaTaj20">GitHub Profile</a>

</td>
</tr>
</table>

</div>

---

## 🌟 Support the Project

If you like CodeArena:

- ⭐ Star this repository.
- 🍴 Fork the project.
- 💡 Share ideas and suggestions.
- 🤝 Contribute to its development.

Every contribution helps CodeArena grow!

---

<div align="center">

### ⚡ CodeArena

**Think. Build. Outperform.**

*Code. Compete. Grow.*

<br/>

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:B8F36B,100:0B0F14&height=120&section=footer" width="100%" />

</div>

