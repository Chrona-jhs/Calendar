package com.sh.calendar_api.schedule;

import lombok.Getter;

import java.time.LocalDateTime;

@Getter
public class ScheduleResponse {

    private Long id;        // 일정 ID (PK)
    private String title;   // 일정 제목
    private LocalDateTime startAt;   // 시작 일시
    private LocalDateTime endAt;     // 종료 일시
    private String description;      // 일정 설명
    private String color;            // 일정 색상 (HEX 코드)
    private Boolean allDay;          // 하루 종일 여부
    private LocalDateTime createdAt; // 생성 일시
    private LocalDateTime updatedAt; // 수정 일시

    public ScheduleResponse(ScheduleEntity schedule) {
        this.id = schedule.getId();
        this.title = schedule.getTitle();
        this.startAt = schedule.getStartAt();
        this.endAt = schedule.getEndAt();
        this.description = schedule.getDescription();
        this.color = schedule.getColor();
        this.allDay = schedule.getAllDay();
        this.createdAt = schedule.getCreatedAt();
        this.updatedAt = schedule.getUpdatedAt();
    }
}
