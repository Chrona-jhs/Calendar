package com.sh.calendar_api.schedule;

import java.time.LocalDateTime;

public class ScheduleDTO {

    public static class CreateRequest {
        private String title;           // 일정 제목
        private LocalDateTime startAt;  // 시작 일시
        private LocalDateTime endAt;    // 종료 일시
        private String description;     // 일정 설명
        private String color;           // 일정 색상 (HEX 코드)
        private Boolean allDay;         // 하루 종일 여부

        // Getter
        public String getTitle() { return title; }
        public LocalDateTime getStartAt() { return startAt; }
        public LocalDateTime getEndAt() { return endAt; }
        public String getDescription() { return description; }
        public String getColor() { return color; }
        public Boolean getAllDay() { return allDay; }
    }

    public static class UpdateRequest {
        private String title;           // 일정 제목
        private LocalDateTime startAt;  // 시작 일시
        private LocalDateTime endAt;    // 종료 일시
        private String description;     // 일정 설명
        private String color;           // 일정 색상 (HEX 코드)
        private Boolean allDay;         // 하루 종일 여부

        // Getter
        public String getTitle() { return title; }
        public LocalDateTime getStartAt() { return startAt; }
        public LocalDateTime getEndAt() { return endAt; }
        public String getDescription() { return description; }
        public String getColor() { return color; }
        public Boolean getAllDay() { return allDay; }
    }
}
