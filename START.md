# How to Run Locally

Since Docker and Python weren't installed on your system, I've modified the backend to use SQLite instead of PostgreSQL and initiated the installation of Python and missing frontend dependencies.

Once Python is installed, you might need to **restart your terminal or IDE** so the `python` command is recognized. 

Then, you can run the application by following these steps:

### 1. Run the Backend
Open a terminal, navigate to the `backend` folder, and run:
```powershell
cd backend
python -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt
pip install uvicorn
uvicorn main:app --reload --port 8000
```

### 2. Run the Frontend
Open a new terminal, navigate to the `frontend` folder, and run:
```powershell
cd frontend
npm run dev
```

The frontend will be available at `http://localhost:5173`.
