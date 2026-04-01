package com.sh.calendar_api.workspace;

import com.sh.calendar_api.global.response.ApiResponse;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/workspaces")
@CrossOrigin(origins = "http://localhost:5173")
public class WorkspaceController {

    private final WorkspaceService workspaceService;

    public WorkspaceController(WorkspaceService workspaceService) {
        this.workspaceService = workspaceService;
    }

    /* =====================
       워크스페이스 생성
       ===================== */
    @PostMapping
    public ApiResponse<WorkspaceResponse> create(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody WorkspaceDTO.CreateRequest request
    ) {
        return ApiResponse.success(
                workspaceService.create(request, userDetails.getUsername())
        );
    }

    /* =====================
       워크스페이스 목록 조회
       ===================== */
    @GetMapping
    public ApiResponse<List<WorkspaceResponse>> findAll(
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        return ApiResponse.success(
                workspaceService.findAll(
                        workspaceService.getUserId(userDetails.getUsername())
                )
        );
    }

    /* =====================
       워크스페이스 단건 조회
       ===================== */
    @GetMapping("/{id}")
    public ApiResponse<WorkspaceResponse> findById(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        return ApiResponse.success(
                workspaceService.findById(
                        id,
                        workspaceService.getUserId(userDetails.getUsername())
                )
        );
    }

    /* =====================
       워크스페이스 수정
       ===================== */
    @PutMapping("/{id}")
    public ApiResponse<WorkspaceResponse> update(
            @PathVariable Long id,
            @RequestBody WorkspaceDTO.UpdateRequest request,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        return ApiResponse.success(
                workspaceService.update(
                        id,
                        request,
                        workspaceService.getUserId(userDetails.getUsername())
                )
        );
    }

    /* =====================
       워크스페이스 삭제
       ===================== */
    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        workspaceService.delete(
                id,
                workspaceService.getUserId(userDetails.getUsername())
        );
        return ApiResponse.success(null);
    }
}
