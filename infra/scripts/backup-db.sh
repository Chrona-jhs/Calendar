#!/bin/bash
#
# Chrona Calendar - Database Backup Script
# 데이터베이스 자동 백업 스크립트
#
# 사용법:
#   ./scripts/backup-db.sh
#
# Cron 설정 (매일 새벽 2시):
#   0 2 * * * /opt/chrona-calendar/scripts/backup-db.sh >> /opt/chrona-calendar/logs/backup.log 2>&1
#

# 설정
BACKUP_DIR="/opt/chrona-calendar/backups"
CONTAINER_NAME="chrona-postgres"
DB_NAME="calendar_db"
DB_USER="chrona_user"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="$BACKUP_DIR/calendar_db_$TIMESTAMP.sql.gz"
RETENTION_DAYS=7

# 색상 코드 (로그용)
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 로그 함수
log_info() {
    echo -e "${GREEN}[INFO]${NC} $(date '+%Y-%m-%d %H:%M:%S') - $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $(date '+%Y-%m-%d %H:%M:%S') - $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $(date '+%Y-%m-%d %H:%M:%S') - $1"
}

# 백업 디렉토리 확인/생성
if [ ! -d "$BACKUP_DIR" ]; then
    log_info "백업 디렉토리 생성: $BACKUP_DIR"
    mkdir -p "$BACKUP_DIR"
fi

# 컨테이너 실행 확인
if ! docker ps | grep -q "$CONTAINER_NAME"; then
    log_error "PostgreSQL 컨테이너가 실행 중이지 않습니다: $CONTAINER_NAME"
    exit 1
fi

# 백업 시작
log_info "데이터베이스 백업 시작..."
log_info "데이터베이스: $DB_NAME"
log_info "백업 파일: $BACKUP_FILE"

# 백업 실행
if docker exec "$CONTAINER_NAME" pg_dump -U "$DB_USER" "$DB_NAME" | gzip > "$BACKUP_FILE"; then
    # 백업 파일 크기 확인
    BACKUP_SIZE=$(du -h "$BACKUP_FILE" | cut -f1)
    log_info "백업 완료! 파일 크기: $BACKUP_SIZE"

    # 심볼릭 링크 생성 (최신 백업)
    LATEST_LINK="$BACKUP_DIR/latest_backup.sql.gz"
    ln -sf "$BACKUP_FILE" "$LATEST_LINK"
    log_info "최신 백업 링크 생성: $LATEST_LINK"
else
    log_error "백업 실패!"
    exit 1
fi

# 오래된 백업 파일 삭제 (보관 기간: RETENTION_DAYS)
log_info "오래된 백업 파일 정리 중... (보관 기간: ${RETENTION_DAYS}일)"
DELETED_COUNT=$(find "$BACKUP_DIR" -name "calendar_db_*.sql.gz" -mtime +$RETENTION_DAYS -type f -delete -print | wc -l)

if [ "$DELETED_COUNT" -gt 0 ]; then
    log_info "${DELETED_COUNT}개의 오래된 백업 파일 삭제됨"
else
    log_info "삭제할 오래된 백업 파일이 없습니다"
fi

# 현재 백업 파일 목록
log_info "현재 백업 파일 목록:"
ls -lh "$BACKUP_DIR"/calendar_db_*.sql.gz 2>/dev/null | tail -5

# 디스크 사용량 확인
DISK_USAGE=$(df -h "$BACKUP_DIR" | tail -1 | awk '{print $5}')
log_info "백업 디렉토리 디스크 사용량: $DISK_USAGE"

# 디스크 사용량 경고 (85% 이상)
if [ "${DISK_USAGE%?}" -ge 85 ]; then
    log_warning "⚠️  디스크 사용량이 85%를 초과했습니다! ($DISK_USAGE)"
    log_warning "오래된 백업 파일을 수동으로 삭제하거나 보관 기간을 줄이세요."
fi

log_info "백업 스크립트 완료"
echo "----------------------------------------"

exit 0
