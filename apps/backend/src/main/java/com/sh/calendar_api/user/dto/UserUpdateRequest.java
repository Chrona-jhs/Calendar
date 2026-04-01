package com.sh.calendar_api.user.dto;

import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
public class UserUpdateRequest {
    private String name;                // 사용자 이름
    private String phoneNumber;         // 전화번호
    private String currentPassword;     // 현재 비밀번호 (비밀번호 변경 시)
    private String newPassword;         // 새 비밀번호 (비밀번호 변경 시)
}
