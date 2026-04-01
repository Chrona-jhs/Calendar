package com.sh.calendar_api.workspace;

import com.sh.calendar_api.global.error.ErrorCode;
import com.sh.calendar_api.global.exception.CustomException;
import com.sh.calendar_api.memo.MemoRepository;
import com.sh.calendar_api.schedule.ScheduleRepository;
import com.sh.calendar_api.user.UserEntity;
import com.sh.calendar_api.user.UserRepository;
import com.sh.calendar_api.workspaceInvite.WorkspaceInviteRepository;
import com.sh.calendar_api.workspaceMember.WorkspaceMemberService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class WorkspaceService {

    private final WorkspaceRepository workspaceRepository;
    private final UserRepository userRepository;
    private final WorkspaceMemberService workspaceMemberService;
    private final ScheduleRepository scheduleRepository;
    private final MemoRepository memoRepository;
    private final WorkspaceInviteRepository workspaceInviteRepository;

    public WorkspaceService(
            WorkspaceRepository workspaceRepository,
            UserRepository userRepository,
            WorkspaceMemberService workspaceMemberService,
            ScheduleRepository scheduleRepository,
            MemoRepository memoRepository,
            WorkspaceInviteRepository workspaceInviteRepository
    ) {
        this.workspaceRepository = workspaceRepository;
        this.userRepository = userRepository;
        this.workspaceMemberService = workspaceMemberService;
        this.scheduleRepository = scheduleRepository;
        this.memoRepository = memoRepository;
        this.workspaceInviteRepository = workspaceInviteRepository;
    }

    @Transactional(readOnly = true)
    public Long getUserId(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new CustomException(ErrorCode.AUTH_UNAUTHORIZED))
                .getId();
    }

    /**
     * 워크스페이스 생성 + OWNER 등록
     */
    public WorkspaceResponse create(WorkspaceDTO.CreateRequest request, String email) {

        // 1. 로그인 유저 조회
        UserEntity user = userRepository.findByEmail(email)
                .orElseThrow(() -> new CustomException(ErrorCode.AUTH_UNAUTHORIZED));

        // 2. 워크스페이스 생성
        WorkspaceEntity workspace = WorkspaceEntity.builder()
                .name(request.getName())
                .description(request.getDescription())
                .build();

        // 3. 워크스페이스 저장 (ID 생성)
        WorkspaceEntity saved = workspaceRepository.save(workspace);

        // 4. OWNER 멤버 자동 등록
        workspaceMemberService.addOwner(saved, user);

        return new WorkspaceResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<WorkspaceResponse> findAll(Long userId) {
        return workspaceMemberService.findByUserId(userId)
                .stream()
                .map(member -> new WorkspaceResponse(member.getWorkspace()))
                .toList();
    }

    @Transactional(readOnly = true)
    public WorkspaceResponse findById(Long id, Long userId) {
        workspaceMemberService.validateMember(id, userId);

        WorkspaceEntity workspace = workspaceRepository.findById(id)
                .orElseThrow(() -> new CustomException(ErrorCode.WORKSPACE_NOT_FOUND));

        return new WorkspaceResponse(workspace);
    }

    public WorkspaceResponse update(Long id, WorkspaceDTO.UpdateRequest request, Long userId) {
        workspaceMemberService.validateOwner(id, userId);

        WorkspaceEntity workspace = workspaceRepository.findById(id)
                .orElseThrow(() -> new CustomException(ErrorCode.WORKSPACE_NOT_FOUND));

        workspace.setName(request.getName());
        workspace.setDescription(request.getDescription());

        return new WorkspaceResponse(workspace);
    }

    public void delete(Long id, Long userId) {
        // 1. OWNER 권한 검증
        workspaceMemberService.validateOwner(id, userId);

        // 2. 워크스페이스 존재 여부 확인
        WorkspaceEntity workspace = workspaceRepository.findById(id)
                .orElseThrow(() -> new CustomException(ErrorCode.WORKSPACE_NOT_FOUND));

        // 3. 외래키 제약 조건을 피하기 위해 관련 데이터를 먼저 삭제
        //    (삭제 순서: 자식 테이블 → 부모 테이블)
        workspaceInviteRepository.deleteByWorkspaceId(id);  // WorkspaceInvite 삭제
        scheduleRepository.deleteByWorkspaceId(id);         // Schedule 삭제
        memoRepository.deleteByWorkspaceId(id);             // Memo 삭제
        workspaceMemberService.deleteAllByWorkspace(workspace);  // WorkspaceMember 삭제

        // 4. 마지막으로 워크스페이스 삭제
        workspaceRepository.delete(workspace);
    }
}
