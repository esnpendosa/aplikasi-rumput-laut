@echo off
echo ============================================
echo   BUILD APK - Manajemen Rumput Laut
echo ============================================
echo.

:: Smart Java Home Resolution
if "%JAVA_HOME%"=="" (
    if exist "C:\Program Files\Eclipse Adoptium\jdk-17.0.19.10-hotspot" (
        set "JAVA_HOME=C:\Program Files\Eclipse Adoptium\jdk-17.0.19.10-hotspot"
    ) else if exist "C:\Program Files\Android\Android Studio\jbr" (
        set "JAVA_HOME=C:\Program Files\Android\Android Studio\jbr"
    ) else if exist "C:\Program Files\Java\jdk-17" (
        set "JAVA_HOME=C:\Program Files\Java\jdk-17"
    )
)

:: Smart Android SDK Resolution
if "%ANDROID_HOME%"=="" (
    if exist "C:\Android" (
        set "ANDROID_HOME=C:\Android"
        set "ANDROID_SDK_ROOT=C:\Android"
    ) else if exist "%LOCALAPPDATA%\Android\Sdk" (
        set "ANDROID_HOME=%LOCALAPPDATA%\Android\Sdk"
        set "ANDROID_SDK_ROOT=%LOCALAPPDATA%\Android\Sdk"
    )
)

:: Add resolved paths to the Environment PATH
if not "%JAVA_HOME%"=="" set "PATH=%JAVA_HOME%\bin;%PATH%"
if not "%ANDROID_HOME%"=="" set "PATH=%ANDROID_HOME%\cmdline-tools\latest\bin;%ANDROID_HOME%\platform-tools;%PATH%"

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
