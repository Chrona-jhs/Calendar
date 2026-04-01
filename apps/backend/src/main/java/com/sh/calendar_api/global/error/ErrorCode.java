package com.sh.calendar_api.global.error;

import lombok.AllArgsConstructor;
import lombok.Getter;
import org.springframework.http.HttpStatus;

@Getter
@AllArgsConstructor
public enum ErrorCode {

    /* ================= 인증 / 인가 ================= */
    AUTH_UNAUTHORIZED(HttpStatus.UNAUTHORIZED, "AUTH_401", "로그인이 필요합니다"),
    AUTH_FORBIDDEN(HttpStatus.FORBIDDEN, "AUTH_403", "접근 권한이 없습니다"),

    AUTH_EMAIL_ALREADY_EXISTS(
            HttpStatus.CONFLICT,
            "AUTH_409",
            "이미 가입된 이메일입니다"
    ),

    AUTH_USER_NOT_FOUND(
            HttpStatus.NOT_FOUND,
            "AUTH_404",
            "존재하지 않는 사용자입니다"
    ),

    AUTH_INVALID_PASSWORD(
            HttpStatus.UNAUTHORIZED,
            "AUTH_401_1",
            "비밀번호가 올바르지 않습니다"
    ),

    /* ================= 공통 ================= */
    INVALID_REQUEST(HttpStatus.BAD_REQUEST, "COMMON_400", "잘못된 요청입니다"),
    NOT_FOUND(HttpStatus.NOT_FOUND, "COMMON_404", "리소스를 찾을 수 없습니다"),
    INTERNAL_SERVER_ERROR(HttpStatus.INTERNAL_SERVER_ERROR, "COMMON_500", "서버 오류가 발생했습니다"),

    /* ================= Workspace ================= */
    WORKSPACE_NOT_FOUND(HttpStatus.NOT_FOUND, "WORKSPACE_404", "워크스페이스가 존재하지 않습니다"),
    WORKSPACE_ACCESS_DENIED(HttpStatus.FORBIDDEN, "WORKSPACE_403", "워크스페이스 접근 권한이 없습니다"),

    /* ================= Workspace Member ================= */
    WORKSPACE_MEMBER_NOT_FOUND(
            HttpStatus.NOT_FOUND,
            "WORKSPACE_MEMBER_404",
            "워크스페이스 멤버가 아닙니다"
    ),

    WORKSPACE_OWNER_REQUIRED(
            HttpStatus.FORBIDDEN,
            "WORKSPACE_MEMBER_403",
            "워크스페이스 소유자만 수행할 수 있는 작업입니다"
    ),

    /* ================= Workspace Invite ================= */
    INVITE_NOT_FOUND(
            HttpStatus.NOT_FOUND,
            "INVITE_404",
            "워크스페이스 초대를 찾을 수 없습니다"
    ),

    INVITE_EXPIRED(
            HttpStatus.BAD_REQUEST,
            "INVITE_400",
            "만료된 초대입니다"
    ),

    INVITE_ALREADY_ACCEPTED(
            HttpStatus.BAD_REQUEST,
            "INVITE_400_1",
            "이미 수락된 초대입니다"
    ),

    INVITE_PERMISSION_DENIED(
            HttpStatus.FORBIDDEN,
            "INVITE_403",
            "초대에 대한 권한이 없습니다"
    ),

    /* ================= Schedule ================= */
    SCHEDULE_NOT_FOUND(
            HttpStatus.NOT_FOUND,
            "SCHEDULE_404",
            "일정을 찾을 수 없습니다"
    ),

    SCHEDULE_ACCESS_DENIED(
            HttpStatus.FORBIDDEN,
            "SCHEDULE_403",
            "일정에 대한 접근 권한이 없습니다"
    ),

    /* ================= Alarm ================= */
    ALARM_NOT_FOUND(
            HttpStatus.NOT_FOUND,
            "ALARM_404",
            "알람을 찾을 수 없습니다"
    ),

    ALARM_BEFORE_CURRENT(
            HttpStatus.BAD_REQUEST,
            "ALARM_400_1",
            "알람을 이미 지난 시간으로 설정할 수 없습니다"
    ),

    // ✅ 수정됨: 에러 코드("ALARM_400_2") 추가 및 끝에 콤마(,) 사용
    ALARM_TIME_ALREADY_PASSED(
            HttpStatus.BAD_REQUEST, 
            "ALARM_400_2", 
            "이미 지난 시간에는 알람을 설정할 수 없습니다"
    ),

    /* ================= Memo ================= */
    MEMO_NOT_FOUND(
            HttpStatus.NOT_FOUND,
            "MEMO_404",
            "메모를 찾을 수 없습니다"
    ); // ✅ 여기가 끝이므로 세미콜론(;)

    private final HttpStatus status;
    private final String code;
    private final String message;
}