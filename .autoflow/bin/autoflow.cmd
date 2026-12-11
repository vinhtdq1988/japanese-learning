@echo off
rem Launcher autoflow riêng của kit này (autoflow install-local). Không sửa tay.
setlocal
set "AUTOFLOW_HOME=%~dp0.."
"%~dp0..\.venv\Scripts\python.exe" -m autoflow %*
exit /b %ERRORLEVEL%
