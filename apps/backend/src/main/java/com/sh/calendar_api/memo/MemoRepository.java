package com.sh.calendar_api.memo;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface MemoRepository extends JpaRepository<MemoEntity, String> {

    // 워크스페이스에 속한 메모 목록
    List<MemoEntity> findByWorkspaceId(Long workspaceId);

    // 워크스페이스 + memoKey로 메모 조회
    Optional<MemoEntity> findByWorkspaceIdAndMemoKey(
            Long workspaceId,
            String memoKey
    );

    // memoKey 중복 체크
    boolean existsByWorkspaceIdAndMemoKey(
            Long workspaceId,
            String memoKey
    );

    // 워크스페이스에 속한 메모 삭제
    void deleteByWorkspaceId(Long workspaceId);
}
