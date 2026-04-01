@echo off
set MODEL_ARG=%1
if "%MODEL_ARG%"=="" (
    set POLLINATIONS_MODEL=glm
) else (
    set POLLINATIONS_MODEL=%MODEL_ARG%
)
echo Starting Claude Code (Pollinations AI Edition) with model: %POLLINATIONS_MODEL%
set USE_POLLINATIONS=true
set DEBUG_POLLINATIONS=true
"C:\Users\fabio\.bun\bin\bun.exe" run main.tsx
