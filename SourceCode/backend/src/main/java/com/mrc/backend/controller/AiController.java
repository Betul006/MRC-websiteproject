package com.mrc.backend.controller;

import com.mrc.backend.dto.AiDtos;
import com.mrc.backend.service.AppointmentSuggestionService;
import com.mrc.backend.service.AssistantService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

/*
 * Randevu saatleri, AI tarih önerisi ve AI Asistan adresleri.
 * /api altında olduğu ve SecurityConfig'te herkese açık listede olmadığı için
 * bu adresleri SADECE GİRİŞ YAPMIŞ kullanıcılar kullanabilir. (Groq kotası korunmuş olur.)
 */
@RestController
@RequestMapping("/api")
public class AiController {

    private final AppointmentSuggestionService suggestionService;
    private final AssistantService assistantService;

    public AiController(AppointmentSuggestionService suggestionService, AssistantService assistantService) {
        this.suggestionService = suggestionService;
        this.assistantService = assistantService;
    }

    // GET /api/appointments/slots?date=2026-12-16 -> ["10:00", "14:00"]  (o günün boş saatleri)
    @GetMapping("/appointments/slots")
    public List<String> slots(@RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return suggestionService.freeTimes(date).stream().map(t -> t.toString()).toList();
    }

    // POST /api/appointments/suggest -> 3 önerilen tarih + açıklama
    @PostMapping("/appointments/suggest")
    public List<AiDtos.Suggestion> suggest(@Valid @RequestBody AiDtos.SuggestRequest req) {
        return suggestionService.suggest(req);
    }

    // POST /api/assistant -> asistanın cevabı ve öneri butonları
    @PostMapping("/assistant")
    public AiDtos.AssistantReply assistant(@Valid @RequestBody AiDtos.AssistantRequest req) {
        return assistantService.reply(req);
    }
}
