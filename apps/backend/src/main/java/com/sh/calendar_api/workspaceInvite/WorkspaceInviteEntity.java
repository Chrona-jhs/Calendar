package com.sh.calendar_api.workspaceInvite;

import com.sh.calendar_api.workspace.WorkspaceEntity;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "workspace_invites")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class WorkspaceInviteEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    private WorkspaceEntity workspace;

    @Column(nullable = false, unique = true)
    private String inviteCode;

    @Column(nullable = false)
    private LocalDateTime expiresAt;

    @Builder
    public WorkspaceInviteEntity(WorkspaceEntity workspace, LocalDateTime expiresAt) {
        this.workspace = workspace;
        this.inviteCode = UUID.randomUUID().toString();
        this.expiresAt = expiresAt;
    }

    public boolean isExpired() {
        return LocalDateTime.now().isAfter(expiresAt);
    }
}
