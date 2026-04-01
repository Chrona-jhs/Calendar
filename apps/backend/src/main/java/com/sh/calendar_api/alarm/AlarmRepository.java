package com.sh.calendar_api.alarm;

import com.sh.calendar_api.schedule.ScheduleEntity;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;

import java.time.LocalDateTime;
import java.util.*;

public interface AlarmRepository extends JpaRepository<AlarmEntity, Long> {

    List<AlarmEntity> findByScheduleId(Long scheduleId);

    Optional<AlarmEntity> findByIdAndScheduleId(Long id, Long scheduleId);

    // 아직 발송되지 않았고 현재 시각 이전인 알람만 조회
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
        select a from AlarmEntity a
        where a.enabled = true
          and a.alarmTime <= :now
    """)
    List<AlarmEntity> findTriggerTargets(LocalDateTime now);
}
