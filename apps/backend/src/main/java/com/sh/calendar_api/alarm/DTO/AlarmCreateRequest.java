package com.sh.calendar_api.alarm.DTO;

import com.sh.calendar_api.alarm.RepeatType;
import lombok.Getter;
import java.time.LocalDateTime;

@Getter
public class AlarmCreateRequest {
    private String name;
    private LocalDateTime alarmTime;
    private boolean enabled;
    private RepeatType repeatType;
}
