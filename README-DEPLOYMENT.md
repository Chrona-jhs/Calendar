# 🚀 Chrona Calendar - 배포 가이드

> **Docker + Docker Compose**를 사용한 Ubuntu VPS 배포

## 📋 빠른 시작

### 1️⃣ 환경 변수 설정

```bash
# 환경 변수 파일 생성
cp .env.example .env

# 환경 변수 편집 (실제 값으로 변경)
nano .env
```

**필수 설정:**
- `DOMAIN`: 실제 도메인명
- `POSTGRES_PASSWORD`: 강력한 DB 비밀번호 (`openssl rand -base64 32`)
- `JWT_SECRET`: JWT 시크릿 키 (`openssl rand -base64 64`)
- `VITE_PUBLIC_DATA_API_KEY`: 공공데이터포털 API 키

### 2️⃣ SSL 인증서 발급

```bash
# 임시 Nginx 시작
docker run -d --name temp-nginx -p 80:80 \
  -v $(pwd)/infra/nginx/conf.d:/etc/nginx/conf.d:ro \
  -v $(pwd)/certbot/www:/var/www/certbot nginx:alpine

# Let's Encrypt 인증서 발급
docker run --rm \
  -v $(pwd)/certbot/conf:/etc/letsencrypt \
  -v $(pwd)/certbot/www:/var/www/certbot \
  certbot/certbot certonly --webroot \
  --webroot-path=/var/www/certbot \
  --email your-email@example.com \
  --agree-tos -d your-domain.com

# 임시 Nginx 정리
docker stop temp-nginx && docker rm temp-nginx
```

### 3️⃣ 애플리케이션 배포

```bash
# 프로덕션 모드로 시작
docker compose -f docker-compose.prod.yml up -d --build

# 로그 확인
docker compose -f docker-compose.prod.yml logs -f
```

### 4️⃣ 배포 확인

브라우저에서 접속:
- **Frontend**: https://your-domain.com
- **Backend Health**: https://your-domain.com/api/actuator/health

---

## 📚 상세 가이드

전체 배포 가이드는 **[docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)**를 참조하세요.

내용:
- VPS 초기 설정
- Docker 설치
- SSL 인증서 발급
- CI/CD 설정
- 모니터링 및 유지보수
- 문제 해결

---

## 🔧 주요 명령어

### 서비스 관리

```bash
# 서비스 시작
docker compose -f docker-compose.prod.yml up -d

# 서비스 중지
docker compose -f docker-compose.prod.yml down

# 서비스 재시작
docker compose -f docker-compose.prod.yml restart

# 로그 확인
docker compose -f docker-compose.prod.yml logs -f
```

### 데이터베이스 백업

```bash
# 수동 백업
./infra/scripts/backup-db.sh

# 백업 파일 확인
ls -lh backups/

# 백업 복원
gunzip < backups/calendar_db_20260322.sql.gz | \
  docker exec -i chrona-postgres psql -U chrona_user -d calendar_db
```

### 업데이트

```bash
# 최신 코드 가져오기
git pull origin main

# 재빌드 및 재시작
docker compose -f docker-compose.prod.yml up -d --build

# 사용하지 않는 이미지 정리
docker image prune -f
```

---

## 📁 프로젝트 구조

```
Calendar/
├── apps/                         # 애플리케이션 소스코드
│   ├── backend/                  # Spring Boot Backend
│   │   ├── Dockerfile
│   │   ├── .dockerignore
│   │   ├── .env.example
│   │   └── src/
│   └── frontend/                 # React Frontend
│       ├── Dockerfile
│       ├── nginx.conf
│       ├── .dockerignore
│       ├── .env.example
│       └── src/
├── infra/                        # 인프라 및 배포 설정
│   ├── nginx/                    # Nginx 프로덕션 설정
│   │   └── conf.d/
│   │       └── default.conf.template
│   └── scripts/                  # 유틸리티 스크립트
│       └── backup-db.sh
├── docs/                         # 문서
│   └── DEPLOYMENT.md
├── .github/workflows/            # CI/CD
│   └── deploy.yml
├── docker-compose.prod.yml       # 프로덕션 Docker Compose
├── .env.example                  # 환경 변수 템플릿
└── .gitignore
```

---

## 🔐 보안 체크리스트

배포 전 필수 확인:

- [ ] 강력한 DB 비밀번호 사용 (최소 32자)
- [ ] JWT secret 64자 이상
- [ ] .env 파일 .gitignore에 포함
- [ ] 방화벽 설정 (22, 80, 443만 허용)
- [ ] SSH 키 기반 인증
- [ ] SSL 인증서 발급
- [ ] 정기 백업 Cron 설정

---

## 🆘 문제 해결

### 컨테이너가 시작되지 않음

```bash
# 로그 확인
docker compose -f docker-compose.prod.yml logs

# 컨테이너 상태
docker ps -a
```

### 데이터베이스 연결 실패

```bash
# PostgreSQL 상태 확인
docker exec chrona-postgres pg_isready -U chrona_user

# 네트워크 확인
docker network inspect chrona-calendar_chrona-network
```

### CORS 오류

```bash
# CORS 설정 확인
cat .env | grep CORS

# Backend 재시작
docker compose -f docker-compose.prod.yml restart backend
```

---

## 📞 지원

문제 발생 시:
1. [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) 문제 해결 섹션 참조
2. GitHub Issues에 문제 등록
3. 로그 파일 첨부

---

## 📄 라이선스

이 프로젝트는 MIT 라이선스를 따릅니다.

---

**배포 성공을 기원합니다! 🎉**
