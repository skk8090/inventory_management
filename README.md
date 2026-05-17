# 🔌 Pandey Electronics — Inventory Management System

A premium, full-stack inventory management application built for local electronics retail shops.
Features real-time stock tracking, daily sales logging, vendor order management, and financial analytics — all with a stunning dark glassmorphic UI.

---

## ✅ Prerequisites (Install These First)

Your friend's laptop needs **only 2 things** installed before running the app:

### 1. Node.js (v18 or higher)
- Download from 👉 https://nodejs.org (choose the **LTS** version)
- After install, verify in PowerShell:
  ```powershell
  node --version   # Should show v18.x or higher
  npm --version    # Should show 9.x or higher
  ```

### 2. Python (v3.10 or higher)
- Download from 👉 https://www.python.org/downloads
- ⚠️ **Important**: During install, check **"Add Python to PATH"**
- After install, verify in PowerShell:
  ```powershell
  python --version  # Should show 3.10 or higher
  ```

> That's it! The `start.ps1` script handles everything else automatically.

---

## 🚀 Method 1: Get Code from GitHub (Recommended)

If your friend has **Git** installed:

```powershell
# 1. Clone the repository
git clone https://github.com/skk8090/inventory_management.git

# 2. Navigate into the project
cd inventory_management

# 3. Run the one-click launcher
powershell -ExecutionPolicy Bypass -File start.ps1
```

The app will open automatically in the browser at **http://localhost:5173**

---

## 📦 Method 2: Share as ZIP File (No Git Required)

If your friend doesn't have Git:

1. Download the ZIP from GitHub:
   👉 https://github.com/skk8090/inventory_management/archive/refs/heads/main.zip
2. Extract it to any folder (e.g. `Desktop`)
3. Open PowerShell **inside the extracted folder** and run:
   ```powershell
   powershell -ExecutionPolicy Bypass -File start.ps1
   ```

---

## 🖥️ What the Launcher Does Automatically

When `start.ps1` runs, it:

| Step | Action |
|------|--------|
| ✅ 1 | Verifies Node.js and Python are installed |
| ✅ 2 | Creates Python virtual environment (`venv`) |
| ✅ 3 | Installs all backend packages from `requirements.txt` |
| ✅ 4 | Installs all frontend packages via `npm install` |
| ✅ 5 | Starts the FastAPI backend on **port 8000** |
| ✅ 6 | Starts the React frontend on **port 5173** |
| ✅ 7 | Opens the app in the default browser automatically |

> ⚡ **First run** takes ~2-3 minutes (downloading packages). Subsequent runs start in under 10 seconds.

---

## 🌐 Application URLs

| Service | URL |
|---------|-----|
| 🖥️ Web Dashboard | http://localhost:5173 |
| 📡 Backend API | http://localhost:8000 |
| 📖 API Swagger Docs | http://localhost:8000/docs |

---

## 🛠️ Manual Start (If `start.ps1` Fails)

Open **two separate PowerShell windows**:

**Window 1 — Backend:**
```powershell
cd backend
python -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt
pip install uvicorn
uvicorn main:app --reload --port 8000
```

**Window 2 — Frontend:**
```powershell
cd frontend
npm install
npm run dev
```

Then open http://localhost:5173 in your browser.

---

## 🐛 Troubleshooting

| Problem | Fix |
|---------|-----|
| `python` not recognized | Reinstall Python and check **"Add to PATH"** during setup |
| `npm` not recognized | Reinstall Node.js (LTS version) |
| Port 8000 already in use | Run `netstat -ano \| findstr "8000"` then `taskkill /PID <id> /F` |
| Port 5173 already in use | Run `netstat -ano \| findstr "5173"` then `taskkill /PID <id> /F` |
| Frontend shows blank page | Wait 10 seconds and refresh — Vite may still be compiling |
| Cannot connect to backend | Make sure the backend window is open and showing `Uvicorn running on http://127.0.0.1:8000` |

---

## 📁 Project Structure

```
inventory_management/
│
├── backend/                  # FastAPI + SQLite Backend
│   ├── main.py               # API endpoints & database models
│   ├── requirements.txt      # Python dependencies
│   └── venv/                 # Auto-created virtual environment (gitignored)
│
├── frontend/                 # React + TypeScript + Vite Frontend
│   ├── src/
│   │   ├── components/       # Dashboard, SalesLog, Inventory, Reports, Orders
│   │   ├── App.tsx           # Main app shell & routing
│   │   └── index.css         # Dark glassmorphic styling
│   └── package.json          # Node dependencies
│
├── start.ps1                 # ⭐ One-click automated launcher
├── .gitignore                # Excludes venv, node_modules, .db files
└── README.md                 # This file
```

---

## 💻 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS v4 |
| Backend | FastAPI (Python), Uvicorn |
| Database | SQLite (zero-config, file-based, auto-created) |
| UI Icons | Lucide React |
| HTTP Client | Axios |

---

> 💾 All data (inventory, sales, orders) is stored locally in `backend/inventory.db` — a single SQLite file. To **transfer data** between machines, just copy this file.
