@REM Licensed to the Apache Software Foundation (ASF) under one
@REM or more contributor license agreements.  See the NOTICE file
@REM distributed with this work for additional information
@REM regarding copyright ownership.  The ASF licenses this file
@REM to you under the Apache License, Version 2.0 (the
@REM "License"); you may not use this file except in compliance
@REM with the License.  You may obtain a copy of the License at
@REM
@REM   http://www.apache.org/licenses/LICENSE-2.0
@REM
@REM Unless required by applicable law or agreed to in writing,
@REM software distributed under the License is distributed on an
@REM "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY
@REM KIND, either express or implied.  See the License for the
@REM specific language governing permissions and limitations
@REM under the License.

@echo off
setlocal EnableExtensions EnableDelayedExpansion

if "%JAVA_HOME%"=="" (
  if exist "C:\Program Files\Java\jdk-22\bin\java.exe" (
    set "JAVA_HOME=C:\Program Files\Java\jdk-22"
  )
)

set "WRAPPER_PROPS=%~dp0.mvn\wrapper\maven-wrapper.properties"
if not exist "%WRAPPER_PROPS%" (
  echo Cannot find %WRAPPER_PROPS% >&2
  exit /b 1
)

for /f "usebackq tokens=1,2 delims==" %%A in ("%WRAPPER_PROPS%") do (
  if "%%A"=="distributionUrl" set "DISTRIBUTION_URL=%%B"
)

if "%DISTRIBUTION_URL%"=="" (
  echo distributionUrl not found in %WRAPPER_PROPS% >&2
  exit /b 1
)

if "%MAVEN_USER_HOME%"=="" set "MAVEN_USER_HOME=%USERPROFILE%\.m2"
set "WRAPPER_DISTS=%MAVEN_USER_HOME%\wrapper\dists"
set "MVN_HOME=%WRAPPER_DISTS%\apache-maven-3.9.9"
set "MVN_CMD=%MVN_HOME%\bin\mvn.cmd"

if not exist "%MVN_CMD%" (
  if not exist "%WRAPPER_DISTS%" mkdir "%WRAPPER_DISTS%"
  set "ZIP_FILE=%WRAPPER_DISTS%\apache-maven-3.9.9-bin.zip"
  echo Downloading Maven from %DISTRIBUTION_URL%...
  powershell -NoProfile -ExecutionPolicy Bypass -Command "[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12; Invoke-WebRequest -Uri '%DISTRIBUTION_URL%' -OutFile '!ZIP_FILE!'; Expand-Archive -Path '!ZIP_FILE!' -DestinationPath '%WRAPPER_DISTS%' -Force; Remove-Item '!ZIP_FILE!' -Force"
  if errorlevel 1 (
    echo Failed to download or extract Maven wrapper distribution. >&2
    exit /b 1
  )
)

call "%MVN_CMD%" %*
exit /b %ERRORLEVEL%
