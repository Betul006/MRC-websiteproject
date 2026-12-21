package com.mrc.backend.security;

import jakarta.servlet.http.HttpServletResponse;

import java.io.IOException;
import java.time.LocalDateTime;

/*
 * Güvenlik katmanında (Controller'a ulaşmadan önce) oluşan 401/403 hatalarını,
 * GlobalExceptionHandler ile AYNI JSON biçiminde yazar. Böylece frontend her hatayı aynı şekilde okur.
 */
public final class JsonErrorWriter {
    private JsonErrorWriter() {}

    public static void write(HttpServletResponse response, int status, String message) throws IOException {
        response.setStatus(status);
        response.setContentType("application/json;charset=UTF-8");
        String safe = message.replace("\\", "\\\\").replace("\"", "\\\"");
        response.getWriter().write("{\"status\":" + status + ",\"message\":\"" + safe
                + "\",\"time\":\"" + LocalDateTime.now() + "\",\"fieldErrors\":{}}");
    }
}
