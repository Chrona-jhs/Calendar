package com.sh.calendar_api.memo;

import com.sh.calendar_api.workspace.WorkspaceEntity;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

@Getter
@NoArgsConstructor(access = lombok.AccessLevel.PROTECTED)
@Entity
@Table(
        name = "memos",
        uniqueConstraints = {
                @UniqueConstraint(columnNames = {"workspace_id", "memo_key"})
        }
)
public class MemoEntity {

    @Id
    @Column(length = 36)
    private String id; // UUID (내부 PK)

    @Column(name = "memo_key", nullable = false, length = 100)
    private String memoKey; // 사용자 지정 ID (외부 노출)

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "workspace_id", nullable = false)
    private WorkspaceEntity workspace;

    @Column(nullable = false, length = 1000)
    private String contents;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PriorityColor priorityColor;

    @Column(nullable = false)
    private LocalDateTime createdAt;

    @Column(nullable = false)
    private LocalDateTime updatedAt;

    /* ======================
       생성자
       ====================== */

    public MemoEntity(
            WorkspaceEntity workspace,
            String memoKey,
            String contents,
            PriorityColor priorityColor
    ) {
        this.id = UUID.randomUUID().toString();
        this.workspace = workspace;
        this.memoKey = memoKey;
        this.contents = contents;
        this.priorityColor = priorityColor;
        this.createdAt = LocalDateTime.now();
        this.updatedAt = this.createdAt;
    }

    /* ======================
       도메인 로직
       ====================== */

    public void update(String contents, PriorityColor priorityColor) {
        this.contents = contents;
        this.priorityColor = priorityColor;
        this.updatedAt = LocalDateTime.now();
    }
}
