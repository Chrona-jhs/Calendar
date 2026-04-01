package com.sh.calendar_api.user.dto;

import com.sh.calendar_api.user.UserEntity;
import com.sh.calendar_api.user.UserRole;
import com.sh.calendar_api.user.AuthProvider;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
public class UserResponse {
    private Long id;
    private String email;
    private String name;
    private String phoneNumber;
    private UserRole role;
    private AuthProvider provider;
    private LocalDateTime lastLoginAt;

    public UserResponse(UserEntity user) {
        this.id = user.getId();
        this.email = user.getEmail();
        this.name = user.getName();
        this.phoneNumber = user.getPhoneNumber();
        this.role = user.getRole();
        this.provider = user.getProvider();
        this.lastLoginAt = user.getLastLoginAt();
    }
}
