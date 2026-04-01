package com.sh.calendar_api.memo.DTO;

import com.sh.calendar_api.memo.MemoEntity;
import com.sh.calendar_api.memo.PriorityColor;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
public class MemoResponse {

    private String id;           // 내부 UUID
    private String memoKey;      // 사용자 지정 ID
    private Long workspaceId;

    private String contents;
    private PriorityColor priorityColor;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    private MemoResponse(
            String id,
            String memoKey,
            Long workspaceId,
            String contents,
            PriorityColor priorityColor,
            LocalDateTime createdAt,
            LocalDateTime updatedAt
    ) {
        this.id = id;
        this.memoKey = memoKey;
        this.workspaceId = workspaceId;
        this.contents = contents;
        this.priorityColor = priorityColor;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public static MemoResponse from(MemoEntity memo) {
        return new MemoResponse(
                memo.getId(),
                memo.getMemoKey(),
                memo.getWorkspace().getId(),
                memo.getContents(),
                memo.getPriorityColor(),
                memo.getCreatedAt(),
                memo.getUpdatedAt()
        );
    }
}
