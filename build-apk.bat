@echo off
echo ============================================
echo   BUILD APK - Manajemen Rumput Laut
echo ============================================
echo.

:: Set Java & Android SDK paths
set "JAVA_HOME=C:\Program Files\Eclipse Adoptium\jdk-17.0.19.10-hotspot"
set "ANDROID_HOME=C:\Android"
set "ANDROID_SDK_ROOT=C:\Android"
set "PATH=%JAVA_HOME%\bin;C:\Android\cmdline-tools\latest\bin;C:\Android\platform-tools;%PATH%"

echo [1/4] Checking Java...
java -version
if errorlevel 1 (
    echo ERROR: Java not found!
    pause
    exit /b 1
)

echo.
echo [2/4] Building web assets (npm run build)...
call npm run build
if errorlevel 1 (
    echo ERROR: Web build failed!
    pause
    exit /b 1
)

echo.
echo [3/4] Syncing to Android (cap sync)...
call npx cap sync
if errorlevel 1 (
    echo ERROR: Cap sync failed!
    pause
    exit /b 1
)

echo.
echo [4/4] Building APK (gradlew assembleDebug)...
cd android
call gradlew.bat assembleDebug
if errorlevel 1 (
    echo ERROR: Gradle build failed!
    cd ..
    pause
    exit /b 1
)
cd ..

echo.
echo ============================================
echo   APK BERHASIL DIBUILD!
echo   Lokasi: android\app\build\outputs\apk\debug\app-debug.apk
echo ============================================
pause
