package com.devflow.devflow_backend.repository;

import com.devflow.devflow_backend.entity.Workspace;
import org.springframework.data.jpa.repository.JpaRepository;

public interface WorkspaceRepository extends JpaRepository<Workspace, Long> {
}