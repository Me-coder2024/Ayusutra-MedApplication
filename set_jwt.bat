@echo off
setlocal enabledelayedexpansion

echo Reading JWT private key...
set "key="
for /f "usebackq delims=" %%i in ("jwt_private_key.pem") do (
    set "key=!key!%%i"
)

echo Setting JWT_PRIVATE_KEY in Convex...
npx convex env set "JWT_PRIVATE_KEY" "!key!"

if %errorlevel% equ 0 (
    echo SUCCESS: JWT_PRIVATE_KEY has been set successfully in Convex
) else (
    echo ERROR: Failed to set JWT_PRIVATE_KEY
)
pause
