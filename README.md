# FastAPI Task Manager Application

This is a clean, simple, and functional Full-Stack Task Manager created for the Python Developer Intern role assignment. 
It uses **FastAPI** for a speedy, robust backend, and **Vanilla HTML/CSS/JS** with glassmorphism aesthetics for a clean and simple interactive UI, fitting the requirement for a responsive, clean, and non-complex stack.

## Architecture & Features

### Backend (FastAPI)
*   **Authentication**: JWT (JSON Web Tokens) with `python-jose`, and password hashing using bcrypt via `passlib`.
*   **Task Management**: Users can only see/update/delete their own tasks. Pagination and filtering (`?completed=true`) supported.
*   **Database**: SQLite via SQLAlchemy ORM.
*   **Validation**: Pydantic models.
*   **Tests**: Clean basic tests using `pytest` and `FastAPI TestClient`.

### Frontend
*   A single-page HTML application seamlessly served by FastAPI via `StaticFiles`.
*   Interactive UI handling registration, login, JWT storage in `localStorage`, and CRUD API invocations via `fetch()`.

---

## 🚀 Setup & Run Locally

### 1. Prerequisites
Ensure you have Python 3.10+ installed.

### 2. Environment Setup
1. Clone the repository.
2. Create your `.env` file from the example:
   ```bash
   cp .env.example .env
   ```
3. Set up the virtual environment:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```
4. Install dependencies:
   ```bash
   pip install -r backend/requirements.txt
   ```

### 3. Run the Application
Start the Uvicorn ASGI server:
```bash
uvicorn backend.main:app --reload
```
You can now access:
*   **Interactive UI**: http://localhost:8000/
*   **API Auto-Documentation**: http://localhost:8000/docs

### 4. Running Tests
Run the pytest suite to validate endpoints:
```bash
pytest tests/
```

---

## 🌐 Deployment Instructions

The repository is built to be deployed extremely easily since FastAPI natively serves the frontend, ensuring you only need a single service (Web Service) to host the full stack.

### Deploying to Render
1. Push this repository to your GitHub account.
2. Go to [Render](https://render.com) and create a new **Web Service**.
3. Connect your repository.
4. Set the **Build Command**:
   ```bash
   pip install -r backend/requirements.txt
   ```
5. Set the **Start Command**:
   ```bash
   uvicorn backend.main:app --host 0.0.0.0 --port $PORT
   ```
6. Add your environment variables in the Render dashboard (e.g., `SECRET_KEY`, `ALGORITHM`).
7. Deploy! Your full app and API documentation (`/docs`) will instantly be live.

### Deploying via Docker
You can also run or deploy via Docker:
```bash
docker build -t fastapi-task-manager .
docker run -p 8000:8000 fastapi-task-manager
```
