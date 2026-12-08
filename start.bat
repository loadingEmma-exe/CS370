@echo off

echo =====================
echo Building Frontend
echo =====================

cd application
docker build -t frontend:latest .
if errorlevel 1 goto error

cd ..

echo.
echo =====================
echo Building Backend
echo =====================

cd backend
docker build -t backend:latest .
if errorlevel 1 goto error

cd ..

echo.
echo =====================
echo Building Postgres
echo =====================

cd postgres
docker build -t postgresproject:latest .
if errorlevel 1 goto error

cd ..

echo.
echo =====================
echo Applying Kubernetes
echo =====================

kubectl apply -f k8s/
if errorlevel 1 goto error

echo.
echo =====================
echo Initial Pod Status
echo =====================

kubectl get pods -n project

echo.
echo Waiting 15 Seconds...
timeout /t 15 /nobreak > nul

echo.
echo =====================
echo Refreshing Pods
echo =====================

kubectl delete pods --all -n project
if errorlevel 1 goto error

echo.
echo Waiting 15 Seconds...
timeout /t 15 /nobreak > nul

echo.
echo =====================
echo Final Pod Status
echo =====================

kubectl get pods -n project

echo.
echo =====================
echo Services
echo =====================

kubectl get svc -n project

echo.
echo =====================
echo Deployment Complete
echo =====================

pause
exit /b 0

:error
echo.
echo =====================
echo BUILD OR DEPLOY FAILED
echo =====================
pause
exit /b 1