package com.sh.calendar_api.workspace;

import com.sh.calendar_api.workspace.WorkspaceEntity;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
public class WorkspaceResponse {

    private Long id;
    private String name;
    private String description;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public WorkspaceResponse(WorkspaceEntity workspace) {
        this.id = workspace.getId();
        this.name = workspace.getName();
        this.description = workspace.getDescription();
        this.createdAt = workspace.getCreatedAt();
        this.updatedAt = workspace.getUpdatedAt();
    }
}
