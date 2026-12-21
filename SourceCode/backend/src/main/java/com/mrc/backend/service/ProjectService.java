package com.mrc.backend.service;

import com.mrc.backend.dto.ProjectDtos;
import com.mrc.backend.entity.Project;
import com.mrc.backend.entity.ProjectImage;
import com.mrc.backend.entity.enums.Section;
import com.mrc.backend.exception.NotFoundException;
import com.mrc.backend.repository.ProjectRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

// Projeler sayfası ve Şirket > Projeler
@Service
public class ProjectService {

    private final ProjectRepository repository;

    public ProjectService(ProjectRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<ProjectDtos.Summary> list(Section section) {
        List<Project> list = (section == null)
                ? repository.findAllByOrderByProjectYearDescCreatedAtDesc()
                : repository.findBySectionOrderByProjectYearDescCreatedAtDesc(section);
        return list.stream().map(ProjectDtos.Summary::from).toList();
    }

    @Transactional(readOnly = true)
    public ProjectDtos.Detail detail(Long id) {
        return ProjectDtos.Detail.from(repository.findById(id).orElseThrow(() -> new NotFoundException("Project not found")));
    }

    @Transactional
    public ProjectDtos.Detail save(Long id, ProjectDtos.SaveRequest req) {
        Project p = (id == null) ? new Project()
                : repository.findById(id).orElseThrow(() -> new NotFoundException("Project not found"));
        p.setTitle(req.title().trim());
        p.setSection(req.section());
        p.setFairName(req.fairName());
        p.setSector(req.sector());
        p.setCity(req.city());
        p.setProjectYear(req.year());
        p.setDescription(req.description());
        // Galeriyi formdan gelen listeyle değiştir. orphanRemoval sayesinde listeden çıkan fotoğraf kayıtları silinir.
        if (req.images() != null) {
            p.getImages().clear();
            for (int i = 0; i < req.images().size(); i++) {
                ProjectImage img = new ProjectImage();
                img.setProject(p);
                img.setUrl(req.images().get(i));
                img.setSortOrder(i);
                p.getImages().add(img);
            }
        }
        return ProjectDtos.Detail.from(repository.save(p));
    }

    @Transactional
    public void delete(Long id) {
        if (!repository.existsById(id)) {
            throw new NotFoundException("Project not found");
        }
        repository.deleteById(id);
    }
}
