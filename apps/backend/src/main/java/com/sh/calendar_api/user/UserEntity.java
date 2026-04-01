package com.sh.calendar_api.user;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
@Entity
@Table(
        name = "users",
        uniqueConstraints = {
                @UniqueConstraint(columnNames = {"email", "provider"})
        }
)
public class UserEntity {

    /* =========================
     * 식별자
     * ========================= */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /* =========================
     * 인증 정보
     * ========================= */
    @Column(nullable = false)
    private String email;

    // LOCAL 로그인만 사용 시 값 존재
    // GOOGLE 로그인 시 null 가능
    @JsonIgnore
    @Column(nullable = true)
    private String password;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private AuthProvider provider;   // LOCAL, GOOGLE

    // google sub 값, 소셜 로그인 시에만 필요
    private String providerId;        

    /* =========================
     * 권한 / 상태
     * ========================= */
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private UserRole role;            // USER, ADMIN

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private UserStatus status;         // ACTIVE, INACTIVE, DELETED

    /* =========================
     * 사용자 프로필
     * ========================= */
    private String name;

    private String phoneNumber;

    private LocalDate birthday;

    /* =========================
     * 감사 / 로그용 시간 필드
     * ========================= */
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    private LocalDateTime deletedAt;

    private LocalDateTime lastLoginAt;

    private String lastLoginIp;

    /* =========================
     * JPA 생명주기
     * ========================= */
    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.status = UserStatus.ACTIVE;
        this.role = UserRole.USER;
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    /* =========================
     * 도메인 메서드
     * ========================= */

    public void updateLastLogin(String ip) {
        this.lastLoginAt = LocalDateTime.now();
        this.lastLoginIp = ip;
    }

    public void softDelete() {
        this.status = UserStatus.DELETED;
        this.deletedAt = LocalDateTime.now();
    }
}