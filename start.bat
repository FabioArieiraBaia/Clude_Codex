@echo off
set MODEL_ARG=%1

REM Disable bun transpilation cache to always use latest source
set BUN_RUNTIME_TRANSPILER_CACHE=0

if "%MODEL_ARG%"=="--local" (
    set USE_LOCAL_MODEL=true
    set USE_POLLINATIONS=false
    set LOCAL_MODEL_URL=http://localhost:1234/v1
    if "%2"=="" (
        set LOCAL_MODEL_NAME=llama3
    ) else (
        set LOCAL_MODEL_NAME=%2
    )
    echo Starting Claude Code Local Mode with model: %LOCAL_MODEL_NAME%
) else (
    set USE_POLLINATIONS=true
    set USE_LOCAL_MODEL=true
    set LOCAL_MODEL_URL=http://localhost:1234/v1
    if "%MODEL_ARG%"=="" (
        set POLLINATIONS_MODEL=glm
    ) else (
        set POLLINATIONS_MODEL=%MODEL_ARG%
    )
    echo Starting Claude Code Pollinations + Local Models
)

set DEBUG_POLLINATIONS=true
"C:\Users\fabio\.bun\bin\bun.exe" run main.tsx
