package com.sh.calendar_api.workspaceInvite;

import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import com.sh.calendar_api.global.response.ApiResponse;

@RestController
@RequestMapping("/api/workspaces/{workspaceId}/invites")
public class WorkspaceInviteController {

    private final WorkspaceInviteService inviteService;

    public WorkspaceInviteController(WorkspaceInviteService inviteService) {
        this.inviteService = inviteService;
    }

    @PostMapping
    public ApiResponse<String> createInvite(
            @PathVariable Long workspaceId,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        String inviteCode = inviteService.createInvite(
                workspaceId,
                inviteService.getUserId(userDetails.getUsername())
        );
        return ApiResponse.success(inviteCode);
    }

    @PostMapping("/accept")
    public ApiResponse<Void> accept(
            @RequestParam String code,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        inviteService.acceptByCode(
                code,
                userDetails.getUsername()
        );
        return ApiResponse.success(null);
    }
}
