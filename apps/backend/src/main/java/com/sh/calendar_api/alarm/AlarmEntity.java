package com.sh.calendar_api.alarm;

import com.sh.calendar_api.schedule.ScheduleEntity;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "alarms")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class AlarmEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "schedule_id", nullable = false)
    private ScheduleEntity schedule;

    @Column(nullable = false, length = 50)
    private String name;

    @Column(nullable = false)
    private LocalDateTime alarmTime;

    @Column(nullable = false)
    private boolean enabled = true;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private RepeatType repeatType = RepeatType.NONE;

    /** 실제로 알람이 발송된 시점 (중복 방지 핵심) */
    private LocalDateTime triggeredAt;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(nullable = false)
    private LocalDateTime updatedAt;

    public AlarmEntity(
            ScheduleEntity schedule,
            String name,
            LocalDateTime alarmTime,
            RepeatType repeatType
    ) {
        this.schedule = schedule;
        this.name = name;
        this.alarmTime = alarmTime;
        this.repeatType = repeatType == null ? RepeatType.NONE : repeatType;
    }

    @PrePersist
    void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    public void update(
            String name,
            LocalDateTime alarmTime,
            boolean enabled,
            RepeatType repeatType
    ) {
        this.name = name;
        this.alarmTime = alarmTime;
        this.enabled = enabled;
        this.repeatType = repeatType;
        this.triggeredAt = null; 
    }

    // 트리거 후처리
    public void afterTriggered(LocalDateTime now) {
        this.triggeredAt = now;

        if (this.repeatType == RepeatType.NONE) {
            // 단발 알람
            this.enabled = false;
        } else {
            // 반복 알람
            this.alarmTime = this.repeatType.nextTime(this.alarmTime);
        }
    }
}
