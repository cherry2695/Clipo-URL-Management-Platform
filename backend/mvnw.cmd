@echo off
setlocal enabledelayedexpansion

set "MAVEN_VERSION=3.9.9"
set "DIST_URL=https://repo.maven.apache.org/maven2/org/apache/maven/apache-maven/3.9.9/apache-maven-3.9.9-bin.zip"
set "M2_WRAPPER_HOME=%USERPROFILE%\.m2\wrapper\clipo-maven-%MAVEN_VERSION%"
set "MVN_BIN=%M2_WRAPPER_HOME%\apache-maven-%MAVEN_VERSION%\bin\mvn.cmd"

if not exist "%MVN_BIN%" (
  echo Downloading Apache Maven %MAVEN_VERSION%...
  powershell -NoProfile -ExecutionPolicy Bypass -Command "$ProgressPreference='SilentlyContinue'; New-Item -ItemType Directory -Force -Path '%M2_WRAPPER_HOME%' | Out-Null; $zip='%M2_WRAPPER_HOME%\maven.zip'; Invoke-WebRequest -Uri '%DIST_URL%' -OutFile $zip; Expand-Archive -Path $zip -DestinationPath '%M2_WRAPPER_HOME%' -Force; Remove-Item $zip -Force"
  if errorlevel 1 (
    echo Failed to download Apache Maven %MAVEN_VERSION%. Please install Maven manually or run via Docker Compose.
    exit /b 1
  )
)

call "%MVN_BIN%" %*
exit /b %ERRORLEVEL%
