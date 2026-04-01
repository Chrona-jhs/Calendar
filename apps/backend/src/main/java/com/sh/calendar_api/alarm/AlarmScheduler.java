package com.sh.calendar_api.alarm;

import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

@Component
@RequiredArgsConstructor
public class AlarmScheduler {
    private final AlarmTrigger alarmTrigger;

    @Scheduled(fixedRate = 60_000)
    public void run() {
        alarmTrigger.trigger(LocalDateTime.now());
    }
}


