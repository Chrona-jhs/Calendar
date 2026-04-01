package com.sh.calendar_api.workspaceInvite;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface WorkspaceInviteRepository
        extends JpaRepository<WorkspaceInviteEntity, Long> {

    Optional<WorkspaceInviteEntity> findByInviteCode(String inviteCode);
    void deleteByWorkspaceId(Long workspaceId);
}
