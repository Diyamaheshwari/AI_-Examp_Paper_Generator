@echo off
echo Checking OpenAI Quota Status...
echo.
cd /d "%~dp0"
php monitor_quota.php
echo.
pause
