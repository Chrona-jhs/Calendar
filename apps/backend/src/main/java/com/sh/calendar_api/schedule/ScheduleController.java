package com.sh.calendar_api.schedule;

import com.sh.calendar_api.workspace.WorkspaceService;
import com.sh.calendar_api.workspaceMember.WorkspaceMemberService;
import com.sh.calendar_api.global.response.ApiResponse;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/workspaces/{workspaceId}/schedules")
public class ScheduleController {

    private final ScheduleService scheduleService;
    private final WorkspaceService workspaceService;

    public ScheduleController(ScheduleService scheduleService, WorkspaceService workspaceService) {
        this.scheduleService = scheduleService;
        this.workspaceService = workspaceService;
    }

    /* =====================
       일정 생성
       ===================== */
    @PostMapping
    public ApiResponse<ScheduleResponse> create(
            @PathVariable Long workspaceId,
            @RequestBody ScheduleDTO.CreateRequest request,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        Long userId = workspaceService.getUserId(userDetails.getUsername());
        return ApiResponse.success(
                scheduleService.create(workspaceId, request, userId)
        );
    }

    /* =====================
       일정 전체 조회
       ===================== */
    @GetMapping
    public ApiResponse<List<ScheduleResponse>> findAll(
            @PathVariable Long workspaceId,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        Long userId = workspaceService.getUserId(userDetails.getUsername());
        return ApiResponse.success(
                scheduleService.findAll(workspaceId, userId)
        );
    }

    /* =====================
       일정 단건 조회
       ===================== */
    @GetMapping("/{id}")
    public ApiResponse<ScheduleResponse> findById(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        Long userId = workspaceService.getUserId(userDetails.getUsername());
        return ApiResponse.success(
                scheduleService.findById(id, userId)
        );
    }

    /* =====================
       일정 수정 (PATCH)
       ===================== */
    @PatchMapping("/{id}")
    public ApiResponse<ScheduleResponse> update(
            @PathVariable Long id,
            @RequestBody ScheduleDTO.UpdateRequest request,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        Long userId = workspaceService.getUserId(userDetails.getUsername());
        return ApiResponse.success(
                scheduleService.update(id, request, userId)
        );
    }

    /* =====================
       일정 삭제
       ===================== */
    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        Long userId = workspaceService.getUserId(userDetails.getUsername());
        scheduleService.delete(id, userId);
        return ApiResponse.success(null);
    }
}