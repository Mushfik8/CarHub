@echo off
echo ============================================
echo   CarHub - Android Auto Install Script
echo ============================================
echo.
echo This script installs CarHub so that Android Auto
echo recognizes it (spoofs Play Store installer).
echo.
echo Make sure your phone is connected via USB
echo and USB debugging is enabled!
echo.

REM Try common ADB locations
set ADB_PATH=
if exist "%LOCALAPPDATA%\Android\Sdk\platform-tools\adb.exe" (
    set ADB_PATH=%LOCALAPPDATA%\Android\Sdk\platform-tools\adb.exe
) else if exist "%ANDROID_HOME%\platform-tools\adb.exe" (
    set ADB_PATH=%ANDROID_HOME%\platform-tools\adb.exe
) else (
    where adb >nul 2>nul
    if %errorlevel%==0 (
        set ADB_PATH=adb
    ) else (
        echo ERROR: ADB not found! Please install Android SDK Platform Tools.
        echo Download from: https://developer.android.com/tools/releases/platform-tools
        pause
        exit /b 1
    )
)

echo Found ADB: %ADB_PATH%
echo.

REM Check for connected device
echo Checking for connected device...
"%ADB_PATH%" devices
echo.

REM First uninstall the old version if it exists
echo Uninstalling old version (if any)...
"%ADB_PATH%" uninstall com.carbrowser 2>nul
echo.

REM Install with Play Store spoofing so Android Auto accepts it
echo Installing CarHub with Play Store signature...
"%ADB_PATH%" install -i "com.android.vending" -r "android\app\build\outputs\apk\release\app-release.apk"

if %errorlevel%==0 (
    echo.
    echo ============================================
    echo   SUCCESS! CarHub installed successfully!
    echo ============================================
    echo.
    echo Now do the following:
    echo   1. Disconnect USB from your phone
    echo   2. Open Android Auto settings on your phone
    echo   3. Go to "Customize Launcher"  
    echo   4. You should now see "CarHub" in the list
    echo   5. Make sure it's checked/enabled
    echo   6. Connect your phone to your car
    echo   7. CarHub will appear on your car display!
    echo.
) else (
    echo.
    echo ERROR: Installation failed!
    echo Make sure USB debugging is enabled on your phone.
    echo.
)

pause
