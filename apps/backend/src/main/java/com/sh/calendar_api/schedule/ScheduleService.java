package com.sh.calendar_api.schedule;

import com.sh.calendar_api.global.exception.CustomException;
import com.sh.calendar_api.global.error.ErrorCode;
import com.sh.calendar_api.workspace.WorkspaceEntity;
import com.sh.calendar_api.workspace.WorkspaceRepository;
import com.sh.calendar_api.workspaceMember.WorkspaceMemberService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class ScheduleService {

    private final ScheduleRepository scheduleRepository;
    private final WorkspaceRepository workspaceRepository;
    private final WorkspaceMemberService workspaceMemberService;

    public ScheduleService(
            ScheduleRepository scheduleRepository,
            WorkspaceRepository workspaceRepository,
            WorkspaceMemberService workspaceMemberService
    ) {
        this.scheduleRepository = scheduleRepository;
        this.workspaceRepository = workspaceRepository;
        this.workspaceMemberService = workspaceMemberService;
    }

    /* =====================
       일정 생성
       ===================== */
    public ScheduleResponse create(Long workspaceId, ScheduleDTO.CreateRequest request, Long userId) {
        workspaceMemberService.validateMember(workspaceId, userId);

        WorkspaceEntity workspace = workspaceRepository.findById(workspaceId)
                .orElseThrow(() -> new CustomException(ErrorCode.WORKSPACE_NOT_FOUND));

        ScheduleEntity schedule = ScheduleEntity.builder()
                .title(request.getTitle())
                .startAt(request.getStartAt())
                .endAt(request.getEndAt())
                .description(request.getDescription())
                .color(request.getColor())
                .allDay(request.getAllDay())
                .workspace(workspace)
                .build();

        return new ScheduleResponse(scheduleRepository.save(schedule));
    }

    /* =====================
       일정 전체 조회 (Workspace 기준)
       ===================== */
    @Transactional(readOnly = true)
    public List<ScheduleResponse> findAll(Long workspaceId, Long userId) {
        workspaceMemberService.validateMember(workspaceId, userId);

        return scheduleRepository.findByWorkspaceId(workspaceId)
                .stream()
                .map(ScheduleResponse::new)
                .collect(Collectors.toList());
    }

    /* =====================
       일정 단건 조회
       ===================== */
    @Transactional(readOnly = true)
    public ScheduleResponse findById(Long scheduleId, Long userId) {
        ScheduleEntity schedule = scheduleRepository.findById(scheduleId)
                .orElseThrow(() -> new CustomException(ErrorCode.SCHEDULE_NOT_FOUND));

        workspaceMemberService.validateMember(schedule.getWorkspace().getId(), userId);

        return new ScheduleResponse(schedule);
    }

    /* =====================
       일정 수정 (PATCH)
       ===================== */
    public ScheduleResponse update(Long scheduleId, ScheduleDTO.UpdateRequest request, Long userId) {
        ScheduleEntity schedule = scheduleRepository.findById(scheduleId)
                .orElseThrow(() -> new CustomException(ErrorCode.SCHEDULE_NOT_FOUND));

        workspaceMemberService.validateOwner(schedule.getWorkspace().getId(), userId);

        schedule.update(
                request.getTitle(),
                request.getStartAt(),
                request.getEndAt(),
                request.getDescription(),
                request.getColor(),
                request.getAllDay()
        );

        return new ScheduleResponse(schedule);
    }

    /* =====================
       일정 삭제
       ===================== */
    public void delete(Long scheduleId, Long userId) {
        ScheduleEntity schedule = scheduleRepository.findById(scheduleId)
                .orElseThrow(() -> new CustomException(ErrorCode.SCHEDULE_NOT_FOUND));

        workspaceMemberService.validateOwner(schedule.getWorkspace().getId(), userId);

        scheduleRepository.delete(schedule);
    }
}
