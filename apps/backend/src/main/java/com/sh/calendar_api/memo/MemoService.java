package com.sh.calendar_api.memo;

import com.sh.calendar_api.global.error.ErrorCode;
import com.sh.calendar_api.global.exception.CustomException;
import com.sh.calendar_api.memo.DTO.*;
import com.sh.calendar_api.workspace.WorkspaceEntity;
import com.sh.calendar_api.workspace.WorkspaceRepository;
import com.sh.calendar_api.workspaceMember.WorkspaceMemberService;
import com.sh.calendar_api.workspace.WorkspaceService;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class MemoService {

    private final MemoRepository memoRepository;
    private final WorkspaceRepository workspaceRepository;
    private final WorkspaceMemberService workspaceMemberService;

    public MemoService(
            MemoRepository memoRepository,
            WorkspaceRepository workspaceRepository,
            WorkspaceMemberService workspaceMemberService
    ) {
        this.memoRepository = memoRepository;
        this.workspaceRepository = workspaceRepository;
        this.workspaceMemberService = workspaceMemberService;
    }

    // 메모 생성
    public MemoEntity create(Long workspaceId, MemoCreateRequest request, Long userId) {
        workspaceMemberService.validateMember(workspaceId, userId);
        WorkspaceEntity workspace = findWorkspace(workspaceId);

        MemoEntity memo = new MemoEntity(
                workspace,
                request.getMemoKey(),
                request.getContents(),
                request.getPriorityColor()
        );

        return memoRepository.save(memo);
    }

    // 메모 목록 조회
    public List<MemoEntity> findByWorkspaceId(Long workspaceId, Long userId) {
        workspaceMemberService.validateMember(workspaceId, userId);
        return memoRepository.findByWorkspaceId(workspaceId);
    }

    // 메모 수정
    @Transactional
    public MemoEntity update(
            Long workspaceId,
            String memoKey,
            MemoUpdateRequest request,
            Long userId
    ) {
        workspaceMemberService.validateOwner(workspaceId, userId);
        MemoEntity memo = findMemo(workspaceId, memoKey);
        memo.update(request.getContents(), request.getPriorityColor());
        return memoRepository.save(memo);
    }

    // 메모 삭제
    public void delete(Long workspaceId, String memoKey, Long userId) {
        workspaceMemberService.validateOwner(workspaceId, userId);
        MemoEntity memo = findMemo(workspaceId, memoKey);
        memoRepository.delete(memo);
    }

    /* ======================
       내부 헬퍼
       ====================== */

    private WorkspaceEntity findWorkspace(Long workspaceId) {
        return workspaceRepository.findById(workspaceId)
                .orElseThrow(() ->
                        new CustomException(ErrorCode.WORKSPACE_NOT_FOUND)
                );
    }

    private MemoEntity findMemo(Long workspaceId, String memoKey) {
        return memoRepository.findByWorkspaceIdAndMemoKey(workspaceId, memoKey)
                .orElseThrow(() ->
                        new CustomException(ErrorCode.MEMO_NOT_FOUND)
                );
    }
}
