@echo off
echo =====================================================================
echo    AERIS — Air Quality Intelligence Platform
echo    B.Tech Minor Project (CSE - Data Science)
echo =====================================================================
echo.
echo Starting FastAPI Backend on port 8088...
start "AERIS Backend (FastAPI)" cmd /k "python -m uvicorn api:app --host 127.0.0.1 --port 8088 --reload"

echo Starting React + Vite + Tailwind Frontend on port 5175...
cd frontend
start "AERIS Frontend (Vite)" cmd /k "npm run dev -- --port 5175"

echo.
echo =====================================================================
echo    AERIS is now launching!
echo    - Backend API Docs: http://127.0.0.1:8088/docs
echo    - Frontend Web App: http://localhost:5175
echo =====================================================================
echo.
pause
