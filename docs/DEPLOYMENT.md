# Chrona Calendar VPS 배포 가이드

> 이 문서는 Chrona Calendar 애플리케이션을 Ubuntu/Debian VPS에 Docker를 사용하여 배포하는 전체 과정을 설명합니다.

## 📋 목차

1. [사전 준비사항](#1-사전-준비사항)
2. [VPS 초기 설정](#2-vps-초기-설정)
3. [Docker 설치](#3-docker-설치)
4. [프로젝트 설정](#4-프로젝트-설정)
5. [SSL 인증서 발급](#5-ssl-인증서-발급)
6. [애플리케이션 배포](#6-애플리케이션-배포)
7. [GitHub Actions CI/CD 설정](#7-github-actions-cicd-설정)
8. [모니터링 및 유지보수](#8-모니터링-및-유지보수)
9. [문제 해결](#9-문제-해결)

---

## 1. 사전 준비사항

### 1.1 필요한 항목

- ✅ **VPS 서버**: Ubuntu 22.04 LTS 권장 (최소 2GB RAM, 20GB 디스크)
- ✅ **도메인 네임**: DNS A 레코드가 VPS IP를 가리켜야 함
- ✅ **GitHub 계정**: CI/CD 자동화용
- ✅ **공공데이터 API 키**: [공공데이터포털](https://www.data.go.kr/)에서 발급

### 1.2 시스템 요구사항

| 항목 | 최소 사양 | 권장 사양 |
|------|----------|----------|
| CPU | 1 vCPU | 2 vCPU |
| RAM | 2GB | 4GB |
| 디스크 | 20GB | 40GB |
| OS | Ubuntu 20.04+ | Ubuntu 22.04 LTS |

### 1.3 로컬 환경 준비

```bash
# 프로젝트가 이미 있다면 생략
git clone <your-repository-url>
cd Calendar

# 환경 변수 파일 복사
cp .env.example .env
cp apps/backend/.env.example apps/backend/.env
cp apps/frontend/.env.example apps/frontend/.env
```

---

## 2. VPS 초기 설정

### 2.1 SSH 접속

```bash
# root로 처음 접속
ssh root@your-vps-ip
```

### 2.2 시스템 업데이트

```bash
# 시스템 패키지 업데이트
apt update && apt upgrade -y

# 기본 도구 설치
apt install -y curl wget git vim
```

### 2.3 새 사용자 생성 (보안 강화)

```bash
# 새 사용자 생성 (root 대신 사용)
adduser chrona

# sudo 권한 부여
usermod -aG sudo chrona

# 새 사용자로 전환
su - chrona
```

### 2.4 SSH 키 기반 인증 설정

**로컬 컴퓨터에서 실행:**

```bash
# SSH 키 생성 (이미 있으면 생략)
ssh-keygen -t ed25519 -C "chrona-calendar-deploy"

# VPS에 공개키 복사
ssh-copy-id chrona@your-vps-ip

# SSH 접속 테스트
ssh chrona@your-vps-ip
```

### 2.5 방화벽 설정

```bash
# UFW 방화벽 설정
sudo ufw default deny incoming
sudo ufw default allow outgoing

# 필수 포트 허용
sudo ufw allow 22/tcp     # SSH
sudo ufw allow 80/tcp     # HTTP
sudo ufw allow 443/tcp    # HTTPS

# 방화벽 활성화
sudo ufw enable

# 상태 확인
sudo ufw status
```

⚠️ **주의**: SSH 포트(22)를 반드시 허용해야 연결이 끊기지 않습니다!

---

## 3. Docker 설치

### 3.1 Docker Engine 설치

```bash
# Docker 공식 설치 스크립트 다운로드
curl -fsSL https://get.docker.com -o get-docker.sh

# 스크립트 실행
sudo sh get-docker.sh

# 현재 사용자를 docker 그룹에 추가
sudo usermod -aG docker $USER

# 로그아웃 후 다시 로그인하여 적용
exit
ssh chrona@your-vps-ip

# Docker 버전 확인
docker --version
```

### 3.2 Docker Compose 설치

```bash
# Docker Compose 최신 버전 다운로드
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose

# 실행 권한 부여
sudo chmod +x /usr/local/bin/docker-compose

# 버전 확인
docker-compose --version
```

### 3.3 Docker 자동 시작 설정

```bash
# Docker 서비스 자동 시작 활성화
sudo systemctl enable docker

# Docker 서비스 상태 확인
sudo systemctl status docker
```

---

## 4. 프로젝트 설정

### 4.1 프로젝트 디렉토리 생성

```bash
# 프로젝트 디렉토리 생성
sudo mkdir -p /opt/chrona-calendar

# 소유권 변경
sudo chown $USER:$USER /opt/chrona-calendar

# 디렉토리 이동
cd /opt/chrona-calendar
```

### 4.2 Git 저장소 클론

```bash
# Git 설치 확인
git --version

# 저장소 클론
git clone <your-repository-url> .

# 브랜치 확인
git branch -a
```

### 4.3 필요한 디렉토리 생성

```bash
# 배포에 필요한 디렉토리 생성
mkdir -p infra/nginx/conf.d
mkdir -p certbot/conf
mkdir -p certbot/www
mkdir -p backups
mkdir -p logs
```

### 4.4 환경 변수 설정

```bash
# 환경 변수 파일 생성
cp .env.example .env

# 환경 변수 편집
nano .env
```

**필수 설정 항목 (.env 파일):**

```bash
# 도메인 설정 (실제 도메인으로 변경)
DOMAIN=your-domain.com

# 데이터베이스 비밀번호 생성
# 강력한 비밀번호 생성 명령어:
openssl rand -base64 32

POSTGRES_DB=calendar_db
POSTGRES_USER=chrona_user
POSTGRES_PASSWORD=<생성된_강력한_비밀번호>

# JWT Secret 생성 (64자)
# 생성 명령어:
openssl rand -base64 64

JWT_SECRET=<생성된_64자_시크릿>
JWT_EXPIRATION=86400000

# API URL
VITE_API_BASE_URL=https://your-domain.com/api

# 공공데이터 API 키
VITE_PUBLIC_DATA_API_KEY=<발급받은_API_키>

# SSL 인증서용 이메일
SSL_EMAIL=admin@your-domain.com
```

**저장 방법 (nano 에디터):**
- `Ctrl + O` → Enter (저장)
- `Ctrl + X` (종료)

---

## 5. SSL 인증서 발급

### 5.1 DNS 설정 확인

SSL 인증서를 발급받기 전에 도메인이 VPS IP를 가리키는지 확인해야 합니다.

```bash
# DNS 확인 (도메인명을 실제 도메인으로 변경)
nslookup your-domain.com
dig your-domain.com

# 결과에 VPS IP가 나와야 함
```

### 5.2 임시 Nginx 컨테이너 시작 (Certbot 검증용)

```bash
# 임시 Nginx 설정 파일 생성
cat > infra/nginx/conf.d/initial.conf << 'EOF'
server {
    listen 80;
    server_name your-domain.com www.your-domain.com;

    location /.well-known/acme-challenge/ {
        root /var/www/certbot;
    }

    location / {
        return 200 'Server is ready';
        add_header Content-Type text/plain;
    }
}
EOF

# 임시 Nginx 시작
docker run -d --name temp-nginx \
    -p 80:80 \
    -v $(pwd)/infra/nginx/conf.d:/etc/nginx/conf.d:ro \
    -v $(pwd)/certbot/www:/var/www/certbot \
    nginx:alpine
```

### 5.3 SSL 인증서 발급

```bash
# Let's Encrypt 인증서 발급
docker run --rm \
    -v $(pwd)/certbot/conf:/etc/letsencrypt \
    -v $(pwd)/certbot/www:/var/www/certbot \
    certbot/certbot certonly \
    --webroot \
    --webroot-path=/var/www/certbot \
    --email your-email@example.com \
    --agree-tos \
    --no-eff-email \
    -d your-domain.com \
    -d www.your-domain.com
```

✅ **성공 메시지 예시:**
```
Successfully received certificate.
Certificate is saved at: /etc/letsencrypt/live/your-domain.com/fullchain.pem
Key is saved at: /etc/letsencrypt/live/your-domain.com/privkey.pem
```

### 5.4 임시 Nginx 정리

```bash
# 임시 Nginx 중지 및 삭제
docker stop temp-nginx
docker rm temp-nginx

# 임시 설정 파일 삭제
rm infra/nginx/conf.d/initial.conf
```

---

## 6. 애플리케이션 배포

### 6.1 Docker 이미지 빌드 및 시작

```bash
# 프로젝트 디렉토리로 이동
cd /opt/chrona-calendar

# 프로덕션 모드로 빌드 및 시작
docker compose -f docker-compose.prod.yml up -d --build
```

**빌드 과정** (5-10분 소요):
```
[+] Building 123.4s (32/32) FINISHED
[+] Running 6/6
 ✔ Network chrona-calendar_chrona-network  Created
 ✔ Volume "chrona-calendar_postgres_data"  Created
 ✔ Container chrona-postgres                Started
 ✔ Container chrona-backend                 Started
 ✔ Container chrona-frontend                Started
 ✔ Container chrona-nginx                   Started
 ✔ Container chrona-certbot                 Started
```

### 6.2 로그 확인

```bash
# 모든 서비스 로그 확인
docker compose -f docker-compose.prod.yml logs -f

# 특정 서비스만 확인
docker logs -f chrona-backend
docker logs -f chrona-frontend
docker logs -f chrona-postgres
docker logs -f chrona-nginx
```

**Ctrl + C**로 로그 종료

### 6.3 서비스 상태 확인

```bash
# 실행 중인 컨테이너 확인
docker ps

# 예상 출력:
# CONTAINER ID   IMAGE                    STATUS                    PORTS
# abc123...      chrona-backend:latest    Up 2 minutes (healthy)    8080/tcp
# def456...      chrona-frontend:latest   Up 2 minutes (healthy)    80/tcp
# ghi789...      postgres:16-alpine       Up 2 minutes (healthy)    5432/tcp
# jkl012...      nginx:1.25-alpine        Up 2 minutes              0.0.0.0:80->80/tcp, 0.0.0.0:443->443/tcp

# 헬스 체크
curl http://localhost:8080/actuator/health  # Backend
curl https://your-domain.com                # Full stack
```

### 6.4 배포 확인

브라우저에서 접속:
- **Frontend**: https://your-domain.com
- **Backend API**: https://your-domain.com/api/actuator/health

---

## 7. GitHub Actions CI/CD 설정

### 7.1 VPS에서 배포용 SSH 키 생성

```bash
# VPS에서 실행
cd ~/.ssh
ssh-keygen -t ed25519 -f github_deploy -C "github-actions-deploy"

# 공개키를 authorized_keys에 추가
cat github_deploy.pub >> authorized_keys

# 개인키 내용 출력 (GitHub Secret에 저장할 것)
cat github_deploy
```

**출력된 개인키를 복사**하여 GitHub Secret에 저장합니다.

### 7.2 GitHub Repository Secrets 설정

GitHub 저장소 → **Settings** → **Secrets and variables** → **Actions** → **New repository secret**

추가할 Secrets:

| Secret 이름 | 값 | 설명 |
|-------------|-----|------|
| `VPS_HOST` | `123.45.67.89` | VPS IP 주소 |
| `VPS_USERNAME` | `chrona` | SSH 사용자명 |
| `VPS_SSH_KEY` | `-----BEGIN OPENSSH PRIVATE KEY-----\n...` | 위에서 생성한 개인키 전체 |
| `VPS_PORT` | `22` | SSH 포트 |
| `DOMAIN` | `your-domain.com` | 도메인명 |

### 7.3 자동 배포 테스트

```bash
# 로컬에서 코드 수정 후 푸시
git add .
git commit -m "test: CI/CD 자동 배포 테스트"
git push origin main
```

GitHub Actions 탭에서 배포 진행 상황 확인:
- ✅ 성공: 녹색 체크 표시
- ❌ 실패: 빨간 X 표시 (로그 확인 필요)

---

## 8. 모니터링 및 유지보수

### 8.1 로그 관리

```bash
# 실시간 로그 확인
docker compose -f docker-compose.prod.yml logs -f

# 최근 100줄 로그
docker compose -f docker-compose.prod.yml logs --tail=100

# 특정 시간대 로그
docker logs --since="2026-01-01T00:00:00" chrona-backend
```

### 8.2 데이터베이스 백업 설정

**자동 백업 스크립트 생성:**

```bash
# 백업 스크립트 생성 (이미 생성되어 있음)
chmod +x infra/scripts/backup-db.sh

# 수동 백업 실행
./infra/scripts/backup-db.sh

# Cron 작업 추가 (매일 새벽 2시)
crontab -e

# 다음 줄 추가:
0 2 * * * /opt/chrona-calendar/infra/scripts/backup-db.sh >> /opt/chrona-calendar/logs/backup.log 2>&1
```

**백업 복원:**

```bash
# 백업 파일 목록 확인
ls -lh backups/

# 백업 복원
gunzip < backups/calendar_db_20260322_020000.sql.gz | \
docker exec -i chrona-postgres psql -U chrona_user -d calendar_db
```

### 8.3 SSL 인증서 자동 갱신 확인

Let's Encrypt 인증서는 90일마다 갱신이 필요합니다. Certbot 컨테이너가 자동으로 12시간마다 확인합니다.

```bash
# Certbot 로그 확인
docker logs chrona-certbot

# 수동 갱신 테스트 (dry-run)
docker compose -f docker-compose.prod.yml exec certbot certbot renew --dry-run
```

### 8.4 서비스 재시작

```bash
# 모든 서비스 재시작
cd /opt/chrona-calendar
docker compose -f docker-compose.prod.yml restart

# 특정 서비스만 재시작
docker compose -f docker-compose.prod.yml restart backend
docker compose -f docker-compose.prod.yml restart frontend
```

### 8.5 애플리케이션 업데이트

```bash
cd /opt/chrona-calendar

# 최신 코드 가져오기
git pull origin main

# 서비스 재빌드 및 재시작
docker compose -f docker-compose.prod.yml up -d --build

# 사용하지 않는 이미지 정리
docker image prune -f
```

### 8.6 디스크 공간 관리

```bash
# 디스크 사용량 확인
df -h

# Docker 디스크 사용량 확인
docker system df

# 사용하지 않는 리소스 정리
docker system prune -a --volumes
```

⚠️ **주의**: `--volumes` 옵션은 사용하지 않는 볼륨도 삭제하므로 주의하세요!

---

## 9. 문제 해결

### 9.1 컨테이너가 시작되지 않음

**증상**: 컨테이너가 계속 재시작되거나 Exited 상태

```bash
# 로그 확인
docker compose -f docker-compose.prod.yml logs backend

# 컨테이너 상태 확인
docker ps -a

# 특정 컨테이너 상세 정보
docker inspect chrona-backend
```

**해결 방법**:
1. 환경 변수 확인: `.env` 파일의 값이 올바른지 확인
2. 포트 충돌 확인: `sudo netstat -tulpn | grep :8080`
3. 메모리 부족: `free -h`로 메모리 확인

### 9.2 데이터베이스 연결 실패

**증상**: Backend 로그에 "Connection refused" 또는 "Authentication failed"

```bash
# PostgreSQL 상태 확인
docker exec chrona-postgres pg_isready -U chrona_user

# 데이터베이스 접속 테스트
docker exec -it chrona-postgres psql -U chrona_user -d calendar_db
```

**해결 방법**:
1. DB 비밀번호 확인: `.env` 파일의 `POSTGRES_PASSWORD`
2. 네트워크 확인: `docker network inspect chrona-calendar_chrona-network`
3. DB 초기화가 필요한 경우:
   ```bash
   docker compose -f docker-compose.prod.yml down -v
   docker compose -f docker-compose.prod.yml up -d
   ```

### 9.3 SSL 인증서 오류

**증상**: "Your connection is not private" 또는 "NET::ERR_CERT_AUTHORITY_INVALID"

```bash
# 인증서 확인
sudo ls -la /opt/chrona-calendar/certbot/conf/live/

# Nginx 설정 테스트
docker exec chrona-nginx nginx -t
```

**해결 방법**:
1. 인증서 재발급 (5.3 섹션 참조)
2. 도메인 DNS 확인: `nslookup your-domain.com`
3. 80번 포트가 열려있는지 확인: `sudo ufw status`

### 9.4 CORS 오류

**증상**: 브라우저 콘솔에 "Access-Control-Allow-Origin" 오류

```bash
# Backend CORS 설정 확인
cat apps/backend/src/main/java/com/sh/calendar_api/auth/SecurityConfig.java

# 환경 변수 확인
cat .env | grep CORS
```

**해결 방법**:
1. `.env` 파일에서 `CORS_ALLOWED_ORIGINS`에 실제 도메인 추가
2. Backend 재시작: `docker compose -f docker-compose.prod.yml restart backend`

### 9.5 GitHub Actions 배포 실패

**증상**: GitHub Actions 워크플로우가 실패

```bash
# VPS에서 SSH 접속 테스트
ssh -i ~/.ssh/github_deploy chrona@your-vps-ip

# Docker 명령어 수동 실행 테스트
cd /opt/chrona-calendar
git pull origin main
docker compose -f docker-compose.prod.yml up -d --build
```

**해결 방법**:
1. GitHub Secrets 확인 (VPS_HOST, VPS_SSH_KEY 등)
2. SSH 키 권한 확인: `chmod 600 ~/.ssh/github_deploy`
3. VPS에서 Git 권한 확인: `git config --global --add safe.directory /opt/chrona-calendar`

---

## 10. 유용한 명령어 모음

### Docker 관리

```bash
# 모든 컨테이너 상태
docker ps -a

# 컨테이너 리소스 사용량
docker stats

# 특정 컨테이너 쉘 접속
docker exec -it chrona-backend sh
docker exec -it chrona-postgres psql -U chrona_user -d calendar_db

# 로그 실시간 확인
docker logs -f chrona-backend
```

### Nginx 관리

```bash
# Nginx 설정 테스트
docker exec chrona-nginx nginx -t

# Nginx 재로드
docker exec chrona-nginx nginx -s reload

# Nginx 접속 로그
docker exec chrona-nginx tail -f /var/log/nginx/access.log
```

### 데이터베이스 관리

```bash
# 데이터베이스 백업
docker exec chrona-postgres pg_dump -U chrona_user calendar_db > backup_$(date +%Y%m%d).sql

# 데이터베이스 복원
cat backup.sql | docker exec -i chrona-postgres psql -U chrona_user -d calendar_db

# SQL 쿼리 실행
docker exec -it chrona-postgres psql -U chrona_user -d calendar_db -c "SELECT * FROM users LIMIT 10;"
```

---

## 11. 보안 체크리스트

배포 후 반드시 확인:

- [ ] 강력한 데이터베이스 비밀번호 사용
- [ ] JWT secret이 64자 이상
- [ ] .env 파일이 .gitignore에 포함됨
- [ ] 방화벽(UFW) 활성화 (22, 80, 443만 허용)
- [ ] SSH 키 기반 인증 사용 (비밀번호 비활성화)
- [ ] SSL 인증서 자동 갱신 확인
- [ ] 정기 백업 설정 (Cron)
- [ ] Docker 이미지 정기 업데이트
- [ ] 로그 모니터링 설정
- [ ] Git 저장소에 민감 정보 없음

---

## 12. 성능 최적화 팁

### 데이터베이스 최적화

```bash
# PostgreSQL 성능 설정
docker exec -it chrona-postgres psql -U chrona_user -d calendar_db

# 인덱스 확인
SELECT * FROM pg_indexes WHERE tablename = 'users';

# 쿼리 성능 분석
EXPLAIN ANALYZE SELECT * FROM schedules WHERE user_id = 1;
```

### Docker 리소스 제한

`docker-compose.prod.yml`에 추가:

```yaml
services:
  backend:
    deploy:
      resources:
        limits:
          cpus: '1.0'
          memory: 1G
        reservations:
          memory: 512M
```

### Nginx 캐싱 활성화

이미 `nginx.conf`에 설정되어 있습니다 (정적 파일 1년 캐싱).

---

## 13. 추가 리소스

- [Docker 공식 문서](https://docs.docker.com/)
- [Nginx 공식 문서](https://nginx.org/en/docs/)
- [Let's Encrypt 문서](https://letsencrypt.org/docs/)
- [Spring Boot 문서](https://spring.io/projects/spring-boot)
- [PostgreSQL 문서](https://www.postgresql.org/docs/)
- [GitHub Actions 문서](https://docs.github.com/en/actions)

---

## 지원 및 문의

문제가 발생하거나 도움이 필요한 경우:

1. GitHub Issues에 문제 등록
2. 로그 파일 첨부 (`docker compose logs`)
3. 환경 정보 명시 (OS, Docker 버전 등)

---

**배포 성공을 기원합니다! 🚀**
