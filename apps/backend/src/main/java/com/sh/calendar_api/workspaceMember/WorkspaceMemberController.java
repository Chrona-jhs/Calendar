package com.sh.calendar_api.workspaceMember;

import org.springframework.web.bind.annotation.*;
import org.springframework.transaction.annotation.Transactional;
import com.sh.calendar_api.global.response.ApiResponse;

import java.util.List;

@RestController
@RequestMapping("/api/workspaces/{workspaceId}/members")
public class WorkspaceMemberController {

    private final WorkspaceMemberService memberService;

    public WorkspaceMemberController(WorkspaceMemberService memberService) {
        this.memberService = memberService;
    }

    @GetMapping
    @Transactional(readOnly = true)
    public ApiResponse<List<WorkspaceMemberEntity>> list(
            @PathVariable Long workspaceId
    ) {
        return ApiResponse.success(
                memberService.findMembers(workspaceId)
        );
    }

    @PatchMapping("/{memberId}/role")
    public ApiResponse<Void> changeRole(
            @PathVariable Long workspaceId,
            @PathVariable Long memberId,
            @RequestParam WorkspaceRole role
    ) {
        memberService.changeRole(workspaceId, memberId, role);
        return ApiResponse.success(null);
    }

    @DeleteMapping("/{memberId}")
    public ApiResponse<Void> remove(
            @PathVariable Long workspaceId,
            @PathVariable Long memberId
    ) {
        memberService.removeMember(workspaceId, memberId);
        return ApiResponse.success(null);
    }
}
