package com.sh.calendar_api.workspaceInvite;

import com.sh.calendar_api.global.exception.CustomException;
import com.sh.calendar_api.global.error.ErrorCode;
import com.sh.calendar_api.user.UserEntity;
import com.sh.calendar_api.user.UserRepository;
import com.sh.calendar_api.workspace.WorkspaceEntity;
import com.sh.calendar_api.workspace.WorkspaceRepository;
import com.sh.calendar_api.workspaceMember.WorkspaceMemberService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@Transactional
public class WorkspaceInviteService {

    private final WorkspaceInviteRepository inviteRepository;
    private final WorkspaceMemberService workspaceMemberService;
    private final WorkspaceRepository workspaceRepository;
    private final UserRepository userRepository;

    public WorkspaceInviteService(
            WorkspaceInviteRepository inviteRepository,
            WorkspaceMemberService workspaceMemberService,
            WorkspaceRepository workspaceRepository,
            UserRepository userRepository
    ) {
        this.inviteRepository = inviteRepository;
        this.workspaceMemberService = workspaceMemberService;
        this.workspaceRepository = workspaceRepository;
        this.userRepository = userRepository;
    }

    public String createInvite(Long workspaceId, Long userId) {
        workspaceMemberService.validateOwner(workspaceId, userId);

        WorkspaceEntity workspace = workspaceRepository.findById(workspaceId)
                .orElseThrow(() -> new CustomException(ErrorCode.WORKSPACE_NOT_FOUND));

        WorkspaceInviteEntity invite = WorkspaceInviteEntity.builder()
                .workspace(workspace)
                .expiresAt(LocalDateTime.now().plusDays(1))
                .build();

        inviteRepository.save(invite);
        return invite.getInviteCode();
    }

    public void acceptInvite(WorkspaceInviteEntity invite, UserEntity user) {
        if (invite.isExpired()) {
            throw new CustomException(ErrorCode.INVITE_EXPIRED);
        }

        Long workspaceId = invite.getWorkspace().getId();
        Long userId = user.getId();

        if (workspaceMemberService.isMember(workspaceId, userId)) {
            return;
        }

        workspaceMemberService.addMember(invite.getWorkspace(), user);
    }

    @Transactional
    public void acceptByCode(String code, String userEmail) {
        WorkspaceInviteEntity invite = inviteRepository.findByInviteCode(code)
                .orElseThrow(() -> new CustomException(ErrorCode.INVITE_NOT_FOUND));

        UserEntity user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new CustomException(ErrorCode.AUTH_USER_NOT_FOUND));

        acceptInvite(invite, user);
    }

    public Long getUserId(String email) {
        UserEntity user = userRepository.findByEmail(email)
                .orElseThrow(() -> new CustomException(ErrorCode.AUTH_USER_NOT_FOUND));
        return user.getId();
    }
}