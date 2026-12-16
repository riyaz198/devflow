package com.devflow.devflow_backend.repository;

import com.devflow.devflow_backend.entity.Task;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TaskRepository extends JpaRepository<Task, Long> {

    List<Task> findByProjectIdOrderByIdDesc(Long projectId);

    List<Task> findByProjectWorkspaceId(Long workspaceId);
}