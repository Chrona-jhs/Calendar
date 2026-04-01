package com.sh.calendar_api.auth;

import com.sh.calendar_api.user.UserEntity;
import com.sh.calendar_api.user.UserRole;
import com.sh.calendar_api.user.AuthProvider;
import lombok.Getter;

@Getter
public class AuthResponseDTO {

    private Long id;
    private String email;
    private String name;
    private UserRole role;
    private AuthProvider provider;
    private String accessToken;   
    private String refreshToken; 

    /**
     * UserEntity에서 올바른 name을 매핑하도록 안전하게 사용
     */
    public AuthResponseDTO(UserEntity user) {
        this.id = user.getId();
        this.email = user.getEmail();
        this.name = user.getName();
        this.role = user.getRole();
        this.provider = user.getProvider();
    }

    public AuthResponseDTO(UserEntity user, String name) {
        this.id = user.getId();
        this.email = user.getEmail();
        this.name = name;
        this.role = user.getRole();
        this.provider = user.getProvider();
    }
    /**
     * ✅ 로그인용 생성자 (UserEntity + 토큰)
     */
    public AuthResponseDTO(UserEntity user, String accessToken, String refreshToken) {
        this.id = user.getId();
        this.email = user.getEmail();
        this.name = user.getName();
        this.role = user.getRole();
        this.provider = user.getProvider();
        this.accessToken = accessToken;
        this.refreshToken = refreshToken;
    }
}