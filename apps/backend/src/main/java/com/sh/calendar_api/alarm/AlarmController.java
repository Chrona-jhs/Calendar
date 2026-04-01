package com.sh.calendar_api.alarm;

import com.sh.calendar_api.alarm.DTO.*;
import com.sh.calendar_api.global.response.ApiResponse;
import com.sh.calendar_api.workspace.WorkspaceService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/workspaces/{workspaceId}/schedules/{scheduleId}/alarms")
public class AlarmController {

    private final AlarmService alarmService;
    private final WorkspaceService workspaceService;

    public AlarmController(AlarmService alarmService, WorkspaceService workspaceService) {
        this.alarmService = alarmService;
        this.workspaceService = workspaceService;
    }

    @PostMapping
    public ApiResponse<AlarmResponse> create(
            @PathVariable Long workspaceId,
            @PathVariable Long scheduleId,
            @RequestBody AlarmCreateRequest request,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        Long userId = workspaceService.getUserId(userDetails.getUsername());
        return ApiResponse.success(
                AlarmResponse.from(
                        alarmService.create(workspaceId, scheduleId, request, userId)
                )
        );
    }

    @GetMapping
    public ApiResponse<List<AlarmResponse>> getAll(
            @PathVariable Long workspaceId,
            @PathVariable Long scheduleId,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        Long userId = workspaceService.getUserId(userDetails.getUsername());
        return ApiResponse.success(
                alarmService.findByScheduleId(workspaceId, scheduleId, userId)
                        .stream()
                        .map(AlarmResponse::from)
                        .toList()
        );
    }

    @PutMapping("/{alarmId}")
    public ApiResponse<AlarmResponse> update(
            @PathVariable Long workspaceId,
            @PathVariable Long scheduleId,
            @PathVariable Long alarmId,
            @RequestBody AlarmUpdateRequest request,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        Long userId = workspaceService.getUserId(userDetails.getUsername());
        return ApiResponse.success(
                AlarmResponse.from(
                        alarmService.update(workspaceId, scheduleId, alarmId, request, userId)
                )
        );
    }

    @DeleteMapping("/{alarmId}")
    public ApiResponse<Void> delete(
            @PathVariable Long workspaceId,
            @PathVariable Long scheduleId,
            @PathVariable Long alarmId,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        Long userId = workspaceService.getUserId(userDetails.getUsername());
        alarmService.delete(workspaceId, scheduleId, alarmId, userId);
        return ApiResponse.success(null);
    }
}
