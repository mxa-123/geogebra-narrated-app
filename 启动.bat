@echo off
set PYW="%LOCALAPPDATA%\Programs\Python\Python315\pythonw.exe"
if not exist %PYW% set PYW="%USERPROFILE%\.workbuddy\binaries\python\envs\default\Scripts\pythonw.exe"
start "" %PYW% "%~dp0launcher.pyw"
