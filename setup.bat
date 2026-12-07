@echo off
echo === Best Shopping Setup ===

echo.
echo [1/3] Setting up Python backend...
cd backend
python -m venv venv
call venv\Scripts\activate
pip install -r requirements.txt
if not exist .env (
    copy .env.example .env
    echo Created backend\.env — please add your Reddit API keys!
)
cd ..

echo.
echo [2/3] Setting up frontend...
cd frontend
npm install
cd ..

echo.
echo [3/3] Done!
echo.
echo Next steps:
echo   1. Edit backend\.env with your Reddit API credentials
echo      (see https://www.reddit.com/prefs/apps)
echo   2. Run start.bat to launch the app
echo.
pause
