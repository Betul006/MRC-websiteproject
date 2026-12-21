package com.mrc.backend.repository;

import com.mrc.backend.entity.Project;
import com.mrc.backend.entity.enums.Section;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ProjectRepository extends JpaRepository<Project, Long> {
    List<Project> findBySectionOrderByProjectYearDescCreatedAtDesc(Section section);
    List<Project> findAllByOrderByProjectYearDescCreatedAtDesc();
}
