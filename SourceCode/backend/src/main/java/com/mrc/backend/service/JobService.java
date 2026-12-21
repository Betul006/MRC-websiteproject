package com.mrc.backend.service;

import com.mrc.backend.dto.JobDtos;
import com.mrc.backend.entity.Job;
import com.mrc.backend.entity.enums.JobStatus;
import com.mrc.backend.exception.BadRequestException;
import com.mrc.backend.exception.NotFoundException;
import com.mrc.backend.repository.JobRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

// Şirket > İşlerim
@Service
public class JobService {

    private final JobRepository repository;

    public JobService(JobRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<JobDtos.Item> list() {
        return repository.findAllByOrderByStartDateAsc().stream().map(JobDtos.Item::from).toList();
    }

    @Transactional
    public JobDtos.Item save(Long id, JobDtos.SaveRequest req) {
        if (req.endDate().isBefore(req.startDate())) {
            throw new BadRequestException("End date cannot be before start date");
        }
        Job j = (id == null) ? new Job()
                : repository.findById(id).orElseThrow(() -> new NotFoundException("Job not found"));
        j.setTitle(req.title().trim());
        j.setCustomerName(req.customerName());
        j.setStartDate(req.startDate());
        j.setEndDate(req.endDate());
        j.setNote(req.note());
        j.setStatus(req.status() == null ? JobStatus.PLANNED : req.status());
        return JobDtos.Item.from(repository.save(j));
    }

    @Transactional
    public void delete(Long id) {
        if (!repository.existsById(id)) {
            throw new NotFoundException("Job not found");
        }
        repository.deleteById(id);
    }
}
