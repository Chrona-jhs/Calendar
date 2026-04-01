package com.sh.calendar_api.workspace;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import lombok.Getter;
import lombok.Builder;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor(access = lombok.AccessLevel.PROTECTED)
@Entity
@Table(name = "workspaces")
public class WorkspaceEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;      // 워크스페이스 번호

    @Column(nullable = false, length = 100)
    private String name;  // 워크스페이스 이름

    @Column(length = 255)
    private String description;      // 워크스페이스 설명

    @Column(nullable = false)
    private LocalDateTime createdAt; // 워크스페이스 생성일

    @Column(nullable = false)
    private LocalDateTime updatedAt; // 워크스페이스 수정일

    @Builder
    public WorkspaceEntity(String name, String description) {
        this.name = name;
        this.description = description;
    }

    /* ======================
       JPA 생명주기 콜백
       ====================== */

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    /* ======================
       Getter / Setter
       ====================== */

    public void setName(String name) {
        this.name = name;
    }

    public void setDescription(String description) {
        this.description = description;
    }
}
