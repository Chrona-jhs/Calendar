package com.sh.calendar_api.workspaceMember;

import org.springframework.data.jpa.repository.JpaRepository;

import com.sh.calendar_api.workspace.WorkspaceEntity;

import java.util.List;
import java.util.Optional;

public interface WorkspaceMemberRepository extends JpaRepository<WorkspaceMemberEntity, Long> {

    List<WorkspaceMemberEntity> findByWorkspaceId(Long workspaceId);

    Optional<WorkspaceMemberEntity> findByWorkspaceIdAndUserId(Long workspaceId, Long userId);

    boolean existsByWorkspaceIdAndUserId(Long workspaceId, Long userId);
    
    List<WorkspaceMemberEntity> findByUserId(Long userId);

    void deleteAllByWorkspace(WorkspaceEntity workspace);
}
