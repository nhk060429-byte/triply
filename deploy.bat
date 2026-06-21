@echo off
chcp 65001 >nul
title Triply - GitHub Pages 원클릭 배포 도구

echo ========================================================
echo             Triply GitHub Pages 배포 프로그램
echo ========================================================
echo.
echo [1/4] 로컬 개발 폴더에서 최신 파일을 동기화합니다...
echo.

:: 원본 폴더에서 최신 소스 파일들을 복사해옵니다. (.git, node_modules, deploy.bat 등 제외)
robocopy "..\domestic-travel-recommendation" "." /E /XD .git node_modules /XF deploy.bat package-lock.json >nul

if %errorlevel% geq 8 (
    echo [경고] 파일 동기화 중 일부 오류가 발생했거나 파일이 발견되지 않았습니다.
) else (
    echo [성공] 최신 파일 동기화가 완료되었습니다.
)
echo.

:: Git 설치 여부 확인
where git >nul 2>nul
if %errorlevel% neq 0 (
    echo [오류] 시스템에 Git이 설치되어 있지 않거나 PATH 설정이 안 되어 있습니다.
    echo Git을 설치한 후 다시 실행해 주세요. (https://git-scm.com/)
    pause
    exit /b
)

:: Git 초기화 검사
if not exist ".git" (
    echo [2/4] Git 저장소를 초기화하는 중...
    git init
    git branch -M main
    echo.
) else (
    echo [2/4] 이미 Git 저장소가 존재합니다.
)

:: 깃 원격지 설정 검사
git remote get-url origin >nul 2>nul
if %errorlevel% neq 0 (
    echo.
    echo [!] 아직 GitHub 원격 저장소(Repository)가 연결되어 있지 않습니다.
    echo.
    set "REPO_URL="
    set /p REPO_URL="GitHub 리포지토리 주소(예: https://github.com/사용자명/리포지토리명.git)를 입력하세요: "
    if not defined REPO_URL (
        echo [오류] 리포지토리 주소가 입력되지 않았습니다. 배포를 취소합니다.
        pause
        exit /b
    )
    git remote add origin "%REPO_URL%"
    echo [성공] 원격 저장소가 안전하게 등록되었습니다.
) else (
    for /f "tokens=*" %%i in ('git remote get-url origin') do set CURRENT_URL=%%i
    echo [성공] 등록된 원격 저장소: %CURRENT_URL%
)
echo.

echo [3/4] 변경 사항을 커밋하는 중...
git add .
git commit -m "Deploy Triply to GitHub Pages - %date% %time%"
echo.

echo [4/4] GitHub로 업로드(Push)하는 중...
git push -u origin main -f

if %errorlevel% neq 0 (
    echo.
    echo [오류] GitHub 업로드에 실패했습니다. 다음 사항을 확인해 보세요:
    echo 1. 입력하신 리포지토리 URL이 정확한지 확인
    echo 2. 깃허브 계정에 대한 쓰기 권한 및 로그인(인증) 상태 확인
    echo 3. 인터넷 연결 상태 확인
) else (
    echo.
    echo ========================================================
    echo   [배포 성공] Triply 웹 서비스 배포가 완료되었습니다!
    echo ========================================================
    echo.
    echo * 깃허브 페이지는 최초 업로드 후 활성화까지 약 1~3분이 걸릴 수 있습니다.
    echo * 깃허브의 Repository -> Settings -> Pages 메뉴에서
    echo   Build and deployment의 Branch가 'main'과 '/(root)'로 
    echo   설정되어 있는지 확인하세요!
    echo.
)

pause
