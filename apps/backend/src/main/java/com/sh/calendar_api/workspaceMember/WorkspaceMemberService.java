package com.sh.calendar_api.workspaceMember;

import com.sh.calendar_api.global.exception.CustomException;
import com.sh.calendar_api.global.error.ErrorCode;
import com.sh.calendar_api.user.UserEntity;
import com.sh.calendar_api.user.UserRepository;
import com.sh.calendar_api.workspace.WorkspaceEntity;
import com.sh.calendar_api.workspace.WorkspaceRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class WorkspaceMemberService {

    private final WorkspaceMemberRepository memberRepository;
    private final WorkspaceRepository workspaceRepository;
    private final UserRepository userRepository;

    public WorkspaceMemberService(
            WorkspaceMemberRepository memberRepository,
            WorkspaceRepository workspaceRepository,
            UserRepository userRepository
    ) {
        this.memberRepository = memberRepository;
        this.workspaceRepository = workspaceRepository;
        this.userRepository = userRepository;
    }

    public List<WorkspaceMemberEntity> findMembers(Long workspaceId) {
        return memberRepository.findByWorkspaceId(workspaceId);
    }

    public List<WorkspaceMemberEntity> findByUserId(Long userId) {
        return memberRepository.findByUserId(userId);
    }

    public void changeRole(Long workspaceId, Long memberId, WorkspaceRole role) {
        WorkspaceMemberEntity member = memberRepository.findById(memberId)
                .orElseThrow(() -> new CustomException(ErrorCode.WORKSPACE_MEMBER_NOT_FOUND));

        member.changeRole(role);
    }

    public void removeMember(Long workspaceId, Long memberId) {
        memberRepository.deleteById(memberId);
    }

    public void addOwner(WorkspaceEntity workspace, UserEntity user) {
        memberRepository.save(
                WorkspaceMemberEntity.builder()
                        .workspace(workspace)
                        .user(user)
                        .role(WorkspaceRole.OWNER)
                        .build()
        );
    }

    @Transactional(readOnly = true)
    public boolean isMember(Long workspaceId, Long userId) {
        return memberRepository.existsByWorkspaceIdAndUserId(workspaceId, userId);
    }

    public void addMember(WorkspaceEntity workspace, UserEntity user) {
        memberRepository.save(
                WorkspaceMemberEntity.builder()
                        .workspace(workspace)
                        .user(user)
                        .role(WorkspaceRole.MEMBER)
                        .build()
        );
    }

    public WorkspaceMemberEntity validateMember(Long workspaceId, Long userId) {
        return memberRepository.findByWorkspaceIdAndUserId(workspaceId, userId)
                .orElseThrow(() -> new CustomException(ErrorCode.WORKSPACE_MEMBER_NOT_FOUND));
    }

    public WorkspaceMemberEntity validateOwner(Long workspaceId, Long userId) {
        WorkspaceMemberEntity member = validateMember(workspaceId, userId);

        if (member.getRole() != WorkspaceRole.OWNER) {
            throw new CustomException(ErrorCode.WORKSPACE_OWNER_REQUIRED);
        }

        return member;
    }

    public void deleteAllByWorkspace(WorkspaceEntity workspace) {
        memberRepository.deleteAllByWorkspace(workspace);
    }
}
