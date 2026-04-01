package com.sh.calendar_api.alarm.DTO;

import com.sh.calendar_api.alarm.RepeatType;
import lombok.Getter;
import java.time.LocalDateTime;

@Getter
public class AlarmUpdateRequest {

    private String name;              // "숙제하기" 등 알람 이름
    private LocalDateTime alarmTime;  // 알람 시간
    private boolean enabled;          // 켜기 / 끄기
    private RepeatType repeatType;
}
