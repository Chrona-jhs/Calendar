package com.sh.calendar_api.memo;

import com.sh.calendar_api.memo.DTO.*;
import com.sh.calendar_api.workspaceMember.WorkspaceMemberService;
import com.sh.calendar_api.workspace.WorkspaceService;
import com.sh.calendar_api.global.response.ApiResponse;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/workspaces/{workspaceId}/memos")
public class MemoController {

    private final MemoService memoService;
    private final WorkspaceService workspaceService;
    private final WorkspaceMemberService workspaceMemberService;

    public MemoController(MemoService memoService, WorkspaceService workspaceService, WorkspaceMemberService workspaceMemberService) {
        this.memoService = memoService;
        this.workspaceService = workspaceService;
        this.workspaceMemberService = workspaceMemberService;
    }

    // 메모 추가
    @PostMapping
    public ApiResponse<MemoResponse> createMemo(
            @PathVariable Long workspaceId,
            @RequestBody MemoCreateRequest request,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        Long userId = workspaceService.getUserId(userDetails.getUsername());
        workspaceMemberService.validateMember(workspaceId, userId);

        return ApiResponse.success(
                MemoResponse.from(
                        memoService.create(workspaceId, request, userId)
                )
        );
    }

    // 메모 목록 조회
    @GetMapping
    public ApiResponse<List<MemoResponse>> getMemos(
            @PathVariable Long workspaceId,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        Long userId = workspaceService.getUserId(userDetails.getUsername());
        workspaceMemberService.validateMember(workspaceId, userId);

        return ApiResponse.success(
                memoService.findByWorkspaceId(workspaceId, userId)
                        .stream()
                        .map(MemoResponse::from)
                        .toList()
        );
    }

    // 메모 수정
    @PutMapping("/{memoKey}")
    public ApiResponse<MemoResponse> updateMemo(
            @PathVariable Long workspaceId,
            @PathVariable String memoKey,
            @RequestBody MemoUpdateRequest request,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        Long userId = workspaceService.getUserId(userDetails.getUsername());
        workspaceMemberService.validateMember(workspaceId, userId);

        return ApiResponse.success(
                MemoResponse.from(
                        memoService.update(workspaceId, memoKey, request, userId)
                )
        );
    }

    // 메모 삭제
    @DeleteMapping("/{memoKey}")
    public ApiResponse<Void> deleteMemo(
            @PathVariable Long workspaceId,
            @PathVariable String memoKey,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        Long userId = workspaceService.getUserId(userDetails.getUsername());
        workspaceMemberService.validateMember(workspaceId, userId);

        memoService.delete(workspaceId, memoKey, userId);
        return ApiResponse.success(null);
    }
}
