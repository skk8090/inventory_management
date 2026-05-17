# Electronics Inventory Management System

Welcome to the **Electronics Inventory Management System**! This is a state-of-the-art, high-performance, full-stack application designed for local retail shops to manage stock in real-time, log daily end-of-day (EOD) sales, track purchase orders, and visualize financial analytics.

Featuring a **premium dark-mode glassmorphic interface**, it is designed to feel highly interactive, responsive, and visual.

---

## ⚡ Quick Start (Automated Script)

We have provided a premium **PowerShell Startup Script** that handles system checks, installs dependencies (both Python and Node), configures the backend virtual environment, launches both servers in separate windows, and opens the application in your default web browser automatically.

### Running with 1-Click:
1. Locate the [start.ps1](file:///c:/Users/Dell/Desktop/Preparation/inventory_management/start.ps1) file in the root folder.
2. **Right-click** on [start.ps1](file:///c:/Users/Dell/Desktop/Preparation/inventory_management/start.ps1) and choose **"Run with PowerShell"**.
3. *Alternatively*, open PowerShell and run:
   ```powershell
   Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
   .\start.ps1
   ```

The script will automatically:
* Check for **Node.js** and **Python** installations.
* Setup the Python virtual environment (`venv`) and install `requirements.txt` + `uvicorn` in the backend.
* Install frontend dependencies (`node_modules`) using `npm install` if not already present.
* Launch the backend on `http://localhost:8000`.
* Launch the frontend on `http://localhost:5173`.
* Open your browser directly to the dashboard.

---

## 🛠️ Manual Start (Fallback)

If you prefer to start the servers manually, follow these instructions:

### 1. Run the Backend API Server
Open a terminal window and execute:
```powershell
cd backend
python -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt
pip install uvicorn
uvicorn main:app --reload --port 8000
```
* **API Documentation**: The interactive swagger docs will be available at `http://localhost:8000/docs`

### 2. Run the Frontend Development Server
Open a second terminal window and execute:
```powershell
cd frontend
npm install
npm run dev
```
* **Web UI**: Open your web browser and navigate to `http://localhost:5173`

---

## 📦 Project Architecture

```
inventory_management/
│
├── backend/                  # FastAPI + SQLite Backend
│   ├── main.py               # Core application logic & API endpoints
│   ├── inventory.db          # SQLite Database
│   ├── requirements.txt      # Python package requirements
│   └── Dockerfile            # Container configuration
│
├── frontend/                 # React + TypeScript + Vite Frontend
│   ├── src/
│   │   ├── components/       # Reusable UI Components (SalesLog, Dashboard, etc.)
│   │   ├── App.tsx           # Main application shell and routing
│   │   └── index.css         # Styling with Tailwind CSS Integration
│   ├── package.json          # Node dependencies & scripts
│   └── Dockerfile            # Frontend container configuration
│
├── start.ps1                 # Automated PowerShell script (Quick Launch)
└── README.md                 # Project documentation
```

---

## 💻 Tech Stack

* **Frontend**: React (TypeScript), Vite, Tailwind CSS v4, Lucide Icons, Recharts for dashboard analytics.
* **Backend**: FastAPI (Python), SQLite (lightweight, zero-config local relational database), Uvicorn.
* **Architecture**: REST API design with real-time state synchronization, premium sidebar layout, modular components, dynamic glassmorphic design.

> All local changes and transactions (inventory adjustments, logged sales, new purchase orders) are permanently saved locally to the SQLite [inventory.db](file:///c:/Users/Dell/Desktop/Preparation/inventory_management/backend/inventory.db) database file in the `backend/` directory.

---

Enjoy using the Electronics Inventory Management System! If you have any feedback or want to add advanced features (e.g. multi-user authentication, cloud replication), feel free to reach out.
