@echo off
chcp 65001 > nul
setlocal
cd /d "%~dp0"

title StatBoard Edu GUI Editor Server

where node >nul 2>nul
if errorlevel 1 (
  echo ==========================================================
  echo  [ERROR] Node.js が見つかりません。
  echo  ローカル直接保存モードを利用するには Node.js LTS を
  echo  インストールしてください: https://nodejs.org/
  echo ==========================================================
  pause
  exit /b 1
)

echo ==========================================================
echo  STATBOARD EDU - GUI EDITOR LAUNCHER
echo  URL: http://localhost:4173/editor/
echo  終了する場合はこのウィンドウで Ctrl+C または閉じてください
echo ==========================================================
echo.

start "" cmd /c "timeout /t 2 /nobreak >nul & start "" http://localhost:4173/editor/"
node "%~dp0editor-server.mjs"

if errorlevel 1 (
  echo.
  echo [ERROR] サーバーが異常終了しました。ポート 4173 が他で使用中か確認してください。
  pause
)
endlocal
