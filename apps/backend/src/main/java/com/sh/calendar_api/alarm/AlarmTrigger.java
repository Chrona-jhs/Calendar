package com.sh.calendar_api.alarm;

import lombok.RequiredArgsConstructor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AlarmTrigger {

    private final AlarmRepository alarmRepository;
    private final SimpMessagingTemplate messagingTemplate;

    @Transactional
    public void trigger(LocalDateTime now) {

        List<AlarmEntity> alarms =
                alarmRepository.findTriggerTargets(now);

        for (AlarmEntity alarm : alarms) {

            Long workspaceId =
                    alarm.getSchedule().getWorkspace().getId();

            messagingTemplate.convertAndSend(
                    "/topic/workspaces/" + workspaceId + "/alarms",
                    alarm.getId()
            );

            alarm.afterTriggered(now);
        }
    }
}

