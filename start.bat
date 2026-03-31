@echo off
echo Starting Claude Code (Pollinations AI Edition)...
set USE_POLLINATIONS=true
set DEBUG_POLLINATIONS=true
"C:\Users\fabio\.bun\bin\bun.exe" run main.tsx %*
