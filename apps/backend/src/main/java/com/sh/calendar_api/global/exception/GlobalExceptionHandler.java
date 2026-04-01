package com.sh.calendar_api.global.exception;

import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import com.sh.calendar_api.global.error.ErrorCode;
import com.sh.calendar_api.global.exception.CustomException;
import com.sh.calendar_api.global.response.ApiResponse;


@Slf4j
@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(CustomException.class)
    public ResponseEntity<ApiResponse<Void>> handleCustomException(CustomException e) {

        ErrorCode errorCode = e.getErrorCode();

        log.warn("CustomException 발생: {}", errorCode.getCode());

        return ResponseEntity
                .status(errorCode.getStatus())
                .body(ApiResponse.error(
                        errorCode.getCode(),
                        errorCode.getMessage()
                ));
    }

    // 예상 못한 에러 (500)
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiResponse<Void>> handleException(Exception e) {

        log.error("Unhandled Exception", e);

        return ResponseEntity
                .status(500)
                .body(ApiResponse.error(
                        "COMMON_500",
                        "서버 내부 오류가 발생했습니다."
                ));
    }
}