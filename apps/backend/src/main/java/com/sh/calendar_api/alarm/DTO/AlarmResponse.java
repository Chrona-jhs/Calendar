package com.sh.calendar_api.alarm.DTO;

import lombok.Getter;
import com.sh.calendar_api.alarm.*;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Getter
@NoArgsConstructor

public class AlarmResponse {
    private Long alarmId;
    private String name;
    private LocalDateTime alarmTime;
    private boolean enabled;

    public static AlarmResponse from(AlarmEntity alarm) {
        AlarmResponse r = new AlarmResponse();
        r.alarmId = alarm.getId();
        r.name = alarm.getName();
        r.alarmTime = alarm.getAlarmTime();
        r.enabled = alarm.isEnabled();
        return r;
    }
}
