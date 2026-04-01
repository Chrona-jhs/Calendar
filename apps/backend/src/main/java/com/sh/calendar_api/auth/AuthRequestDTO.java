package com.sh.calendar_api.auth;

import com.sh.calendar_api.user.AuthProvider;

import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
public class AuthRequestDTO {

    private String email;
    private String name;
    private String password; // 비밀번호 (Auth v2 - Local 로그인용)

    private AuthProvider provider; // Local, GOOGLE
    private String providerId; // OAuth2 제공자 ID

    private String idToken;
}