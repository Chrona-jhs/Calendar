package com.sh.calendar_api.schedule;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ScheduleRepository extends JpaRepository<ScheduleEntity, Long> {

    List<ScheduleEntity> findByWorkspaceId(Long workspaceId);
    Optional<ScheduleEntity> findByIdAndWorkspaceId(
            Long id,
            Long workspaceId
    );
    void deleteByWorkspaceId(Long workspaceId);
}