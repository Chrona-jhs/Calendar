package com.sh.calendar_api.schedule;

import com.sh.calendar_api.workspace.WorkspaceEntity;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Builder;

import java.time.LocalDateTime;

@Getter
@NoArgsConstructor(access = lombok.AccessLevel.PROTECTED)
@Entity
@Table(name = "schedules")
public class ScheduleEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id; // 일정 ID (PK)

    @Column(nullable = false, length = 100)
    private String title; // 일정 제목

    @Column(nullable = false)
    private LocalDateTime startAt; // 시작 일시

    @Column(nullable = false)
    private LocalDateTime endAt; // 종료 일시

    @Column(length = 255)
    private String description; // 일정 설명

    @Column(length = 7)
    private String color; // 일정 색상 (HEX 코드, 기본값: #FF6B6B)

    @Column(nullable = true)
    private Boolean allDay; // 하루 종일 여부 (기본값: false)

    /* ======================
       Workspace 연관관계
       ====================== */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "workspace_id", nullable = false)
    private WorkspaceEntity workspace;

    /* ======================
       감사 컬럼
       ====================== */
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt; // 생성 일시

    @Column(nullable = false)
    private LocalDateTime updatedAt; // 수정 일시

    @Builder
    public ScheduleEntity(
            String title,
            LocalDateTime startAt,
            LocalDateTime endAt,
            String description,
            String color,
            Boolean allDay,
            WorkspaceEntity workspace
    ) {
        this.title = title;
        this.startAt = startAt;
        this.endAt = endAt;
        this.description = description;
        this.color = color != null ? color : "#FF6B6B";
        this.allDay = allDay != null ? allDay : false;
        this.workspace = workspace;
    }

    /* ======================
       JPA 생명주기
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
       도메인 변경 메서드
       ====================== */

    public void update(
            String title,
            LocalDateTime startAt,
            LocalDateTime endAt,
            String description,
            String color,
            Boolean allDay
    ) {
        if (title != null) this.title = title;
        if (startAt != null) this.startAt = startAt;
        if (endAt != null) this.endAt = endAt;
        if (description != null) this.description = description;
        if (color != null) this.color = color;
        if (allDay != null) this.allDay = allDay;
    }
}
