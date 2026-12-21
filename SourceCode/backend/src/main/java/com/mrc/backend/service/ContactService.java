package com.mrc.backend.service;

import com.mrc.backend.dto.ContactDtos;
import com.mrc.backend.entity.ContactMessage;
import com.mrc.backend.exception.NotFoundException;
import com.mrc.backend.repository.ContactMessageRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

// İletişim formu mesajları ve şirketin yanıtları
@Service
public class ContactService {

    private final ContactMessageRepository repository;

    public ContactService(ContactMessageRepository repository) {
        this.repository = repository;
    }

    @Transactional
    public ContactDtos.Item send(ContactDtos.SendRequest req) {
        ContactMessage m = new ContactMessage();
        m.setFullName(req.fullName().trim());
        m.setEmail(req.email().trim());
        m.setMessage(req.message().trim());
        return ContactDtos.Item.from(repository.save(m));
    }

    @Transactional(readOnly = true)
    public List<ContactDtos.Item> all() {
        return repository.findAllByOrderByCreatedAtDesc().stream().map(ContactDtos.Item::from).toList();
    }

    @Transactional
    public ContactDtos.Item reply(Long id, String reply) {
        ContactMessage m = repository.findById(id).orElseThrow(() -> new NotFoundException("Message not found"));
        m.setReply(reply.trim());
        return ContactDtos.Item.from(m);
    }
}
