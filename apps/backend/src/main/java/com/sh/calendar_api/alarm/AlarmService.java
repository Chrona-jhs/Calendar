package com.sh.calendar_api.alarm;

import com.sh.calendar_api.alarm.DTO.*;
import com.sh.calendar_api.global.error.ErrorCode;
import com.sh.calendar_api.global.exception.CustomException;
import com.sh.calendar_api.schedule.ScheduleEntity;
import com.sh.calendar_api.schedule.ScheduleRepository;
import com.sh.calendar_api.workspaceMember.WorkspaceMemberService;
import com.sh.calendar_api.workspace.WorkspaceService;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AlarmService {

    private final AlarmRepository alarmRepository;
    private final ScheduleRepository scheduleRepository;
    private final WorkspaceMemberService workspaceMemberService;


    // 알람 생성
    public AlarmEntity create(
            Long workspaceId,
            Long scheduleId,
            AlarmCreateRequest request,
            Long userId
    ) {
        workspaceMemberService.validateMember(workspaceId, userId);

        ScheduleEntity schedule = scheduleRepository.findByIdAndWorkspaceId(scheduleId, workspaceId)
                .orElseThrow(() -> new CustomException(ErrorCode.SCHEDULE_NOT_FOUND));
                
        if (request.getAlarmTime().isBefore(LocalDateTime.now())) {
                throw new CustomException(ErrorCode.ALARM_TIME_ALREADY_PASSED);}

        AlarmEntity alarm = new AlarmEntity(
                schedule,
                request.getName(),
                request.getAlarmTime(),
                request.getRepeatType()
        );

        return alarmRepository.save(alarm);
    }

    // 알람 목록 조회
    public List<AlarmEntity> findByScheduleId(
            Long workspaceId,
            Long scheduleId,
            Long userId
    ) {
        workspaceMemberService.validateMember(workspaceId, userId);

        scheduleRepository.findByIdAndWorkspaceId(scheduleId, workspaceId)
                .orElseThrow(() -> new CustomException(ErrorCode.SCHEDULE_NOT_FOUND));

        return alarmRepository.findByScheduleId(scheduleId);
    }

    // 알람 수정
    @Transactional
    public AlarmEntity update(
            Long workspaceId,
            Long scheduleId,
            Long alarmId,
            AlarmUpdateRequest request,
            Long userId
    ) {
        workspaceMemberService.validateOwner(workspaceId, userId);

        scheduleRepository.findByIdAndWorkspaceId(scheduleId, workspaceId)
                .orElseThrow(() -> new CustomException(ErrorCode.SCHEDULE_NOT_FOUND));

        AlarmEntity alarm = alarmRepository.findByIdAndScheduleId(alarmId, scheduleId)
                .orElseThrow(() -> new CustomException(ErrorCode.ALARM_NOT_FOUND));

        if (request.isEnabled() && request.getAlarmTime().isBefore(LocalDateTime.now())) {
                throw new CustomException(ErrorCode.ALARM_TIME_ALREADY_PASSED);}

        alarm.update(
                request.getName(),
                request.getAlarmTime(),
                request.isEnabled(),
                request.getRepeatType()
        );

        return alarm;
    }

    // 알람 삭제
    public void delete(
            Long workspaceId,
            Long scheduleId,
            Long alarmId,
            Long userId
    ) {
        workspaceMemberService.validateOwner(workspaceId, userId);

        scheduleRepository.findByIdAndWorkspaceId(scheduleId, workspaceId)
                .orElseThrow(() -> new CustomException(ErrorCode.SCHEDULE_NOT_FOUND));

        AlarmEntity alarm = alarmRepository.findByIdAndScheduleId(alarmId, scheduleId)
                .orElseThrow(() -> new CustomException(ErrorCode.ALARM_NOT_FOUND));

        alarmRepository.delete(alarm);
    }
}
