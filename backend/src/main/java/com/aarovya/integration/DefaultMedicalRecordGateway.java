package com.aarovya.integration;

import java.awt.Color;
import java.awt.Font;
import java.awt.FontMetrics;
import java.awt.Graphics2D;
import java.awt.RenderingHints;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import javax.imageio.ImageIO;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import com.aarovya.clinical.exception.ConflictException;
import com.aarovya.clinical.exception.ServiceUnavailableException;
import com.aarovya.record.entity.MedicalRecord;
import com.aarovya.record.entity.RecordVersion;
import com.aarovya.record.enums.AuthenticityStatus;
import com.aarovya.record.enums.RecordStatus;
import com.aarovya.record.integration.RecordMalwareScanner;
import com.aarovya.record.integration.RecordTimeline;
import com.aarovya.record.repository.MedicalRecordRepository;
import com.aarovya.record.repository.RecordVersionRepository;
import com.aarovya.record.storage.PrivateFileStorage;
import com.aarovya.record.storage.StoredFile;
import com.aarovya.security.CurrentUserService;
import com.aarovya.services.AuditLogService;
import com.aarovya.timeline.enums.TimelineEventType;
import com.fasterxml.jackson.databind.ObjectMapper;

@Component
public class DefaultMedicalRecordGateway implements MedicalRecordGateway {
    private final MedicalRecordRepository records;
    private final RecordVersionRepository versions;
    private final PrivateFileStorage storage;
    private final RecordMalwareScanner scanner;
    private final RecordTimeline timeline;
    private final CurrentUserService currentUser;
    private final AuditLogService audit;
    private final ObjectMapper mapper;

    public DefaultMedicalRecordGateway(MedicalRecordRepository records, RecordVersionRepository versions,
            PrivateFileStorage storage, RecordMalwareScanner scanner, RecordTimeline timeline,
            CurrentUserService currentUser, AuditLogService audit, ObjectMapper mapper) {
        this.records = records;
        this.versions = versions;
        this.storage = storage;
        this.scanner = scanner;
        this.timeline = timeline;
        this.currentUser = currentUser;
        this.audit = audit;
        this.mapper = mapper;
    }

    @Override
    @Transactional(propagation = Propagation.MANDATORY)
    public Long publishLabResult(Long patientId, Long labId, Long bookingId, Long resultId, Long validatedBy,
            OffsetDateTime validatedAt, Map<String, Object> resultData, Long previousRecordVersionId, String idempotencyKey) {
        Long actor = currentUser.getCurrentUserId();
        OffsetDateTime now = OffsetDateTime.now();
        MedicalRecord record;
        int versionNumber;
        String event;
        if (previousRecordVersionId == null) {
            record = records.saveAndFlush(new MedicalRecord(patientId, actor, "Laboratory result " + bookingId,
                    "LAB_RESULT", "Validated laboratory report", validatedAt.toLocalDate(), "LABORATORY", RecordStatus.ACTIVE, now, now));
            versionNumber = 1;
            event = TimelineEventType.RECORD_UPLOADED.name();
        } else {
            RecordVersion previous = versions.findById(previousRecordVersionId)
                    .orElseThrow(() -> new ConflictException("Previous medical record version is missing"));
            record = records.findByIdForUpdate(previous.getRecordId())
                    .filter(existing -> patientId.equals(existing.getPatientId()) && "LAB_RESULT".equals(existing.getRecordType())
                            && existing.getStatus() == RecordStatus.ACTIVE)
                    .orElseThrow(() -> new ConflictException("Previous laboratory medical record is invalid"));
            versionNumber = versions.findHighestVersionNumber(record.getRecordId()) + 1;
            event = TimelineEventType.RECORD_VERSION_UPLOADED.name();
        }
        byte[] report = renderReport(patientId, labId, bookingId, resultId, validatedBy, validatedAt, resultData);
        StoredFile stored = storage.storeAndScan(new GeneratedReport("lab-result-" + resultId + ".png", report), scanner);
        RecordVersion version = versions.saveAndFlush(new RecordVersion(record.getRecordId(), versionNumber, stored.getFileName(),
                stored.getStorageKey(), stored.getFileType(), stored.getFileSize(), stored.getChecksum(), AuthenticityStatus.VERIFIED,
                actor, now));
        timeline.recordEvent(patientId, record.getRecordId(), version.getRecordVersionId(), event, record.getTitle(), now);
        audit.logSuccess(actor, patientId, "RECORD_VERSION", version.getRecordVersionId(), "LAB_RESULT_RECORD_PUBLISHED", null);
        return version.getRecordVersionId();
    }

    private byte[] renderReport(Long patientId, Long labId, Long bookingId, Long resultId, Long validatorId,
            OffsetDateTime validatedAt, Map<String, Object> resultData) {
        final int width = 1200;
        final int margin = 48;
        Font font = new Font(Font.MONOSPACED, Font.PLAIN, 20);
        List<String> lines = new ArrayList<>();
        try {
            BufferedImage canvas = new BufferedImage(1, 1, BufferedImage.TYPE_INT_RGB);
            Graphics2D measurement = canvas.createGraphics();
            measurement.setFont(font);
            FontMetrics metrics = measurement.getFontMetrics();
            String text = "AAROVYA LABORATORY RESULT\n\nPatient ID: " + patientId + "  Lab ID: " + labId
                    + "\nBooking ID: " + bookingId + "  Result ID: " + resultId + "\nValidated by: " + validatorId
                    + "\nValidated at: " + validatedAt + "\n\n" + mapper.writerWithDefaultPrettyPrinter().writeValueAsString(resultData);
            for (String line : text.split("\\R", -1)) {
                StringBuilder wrapped = new StringBuilder();
                for (int offset = 0; offset < line.length();) {
                    int codePoint = line.codePointAt(offset);
                    String value = new String(Character.toChars(codePoint));
                    if (!wrapped.isEmpty() && metrics.stringWidth(wrapped + value) > width - margin * 2) {
                        lines.add(wrapped.toString());
                        wrapped.setLength(0);
                    }
                    wrapped.append(value);
                    offset += Character.charCount(codePoint);
                    if (lines.size() > 400) throw new ConflictException("Laboratory report exceeds supported document size");
                }
                lines.add(wrapped.toString());
            }
            int lineHeight = metrics.getHeight() + 5;
            measurement.dispose();
            if (lines.size() > 400) throw new ConflictException("Laboratory report exceeds supported document size");
            BufferedImage image = new BufferedImage(width, margin * 2 + lines.size() * lineHeight, BufferedImage.TYPE_INT_RGB);
            Graphics2D graphics = image.createGraphics();
            graphics.setColor(Color.WHITE);
            graphics.fillRect(0, 0, image.getWidth(), image.getHeight());
            graphics.setColor(Color.BLACK);
            graphics.setFont(font);
            graphics.setRenderingHint(RenderingHints.KEY_TEXT_ANTIALIASING, RenderingHints.VALUE_TEXT_ANTIALIAS_ON);
            int baseline = margin + graphics.getFontMetrics().getAscent();
            for (String line : lines) {
                graphics.drawString(line, margin, baseline);
                baseline += lineHeight;
            }
            graphics.dispose();
            ByteArrayOutputStream bytes = new ByteArrayOutputStream();
            if (!ImageIO.write(image, "PNG", bytes)) throw new IOException("PNG writer unavailable");
            return bytes.toByteArray();
        } catch (IOException exception) {
            throw new ServiceUnavailableException("Laboratory report generation is unavailable");
        }
    }

    private record GeneratedReport(String filename, byte[] contents) implements MultipartFile {
        public String getName() { return "file"; }
        public String getOriginalFilename() { return filename; }
        public String getContentType() { return "image/png"; }
        public boolean isEmpty() { return contents.length == 0; }
        public long getSize() { return contents.length; }
        public byte[] getBytes() { return contents.clone(); }
        public InputStream getInputStream() { return new ByteArrayInputStream(contents); }
        public void transferTo(File destination) throws IOException { Files.write(destination.toPath(), contents); }
    }
}
