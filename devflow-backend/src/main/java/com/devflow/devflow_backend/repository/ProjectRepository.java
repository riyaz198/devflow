package com.devflow.devflow_backend.repository;

import com.devflow.devflow_backend.entity.Project;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ProjectRepository extends JpaRepository<Project, Long> {

    List<Project> findByWorkspaceId(Long workspaceId);

    long countByWorkspaceId(Long workspaceId);
}