package com.aarovya.admin.service;

import java.time.OffsetDateTime;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.aarovya.common.web.AuthorizedPages;
import com.aarovya.admin.dto.request.ComplaintDecisionRequest;
import com.aarovya.admin.dto.request.ComplaintRequest;
import com.aarovya.admin.dto.response.ComplaintResponse;
import com.aarovya.admin.entity.Complaint;
import com.aarovya.admin.enums.AdminPermission;
import com.aarovya.admin.enums.ComplaintStatus;
import com.aarovya.admin.repository.ComplaintRepository;
import com.aarovya.record.exception.RecordException;

@Service
@Transactional
public class ComplaintService {

    private static final String RESOURCE = "COMPLAINT";

    private final ComplaintRepository complaints;
    private final AdminAuthorization authorization;

    public ComplaintService(ComplaintRepository complaints, AdminAuthorization authorization) {
        this.complaints = complaints;
        this.authorization = authorization;
    }

    public ComplaintResponse submit(ComplaintRequest request, String requestId) {
        if (request == null || !AdminInputs.validText(request.getSubject()) || request.getSubject().length() > 200
                || !AdminInputs.validText(request.getDescription())) {
            throw AdminInputs.invalid("A subject of at most 200 characters and a description are required.");
        }
        Long actor = authorization.currentActor();
        Complaint complaint = new Complaint(actor, request.getSubject().strip(), request.getDescription().strip(),
                ComplaintStatus.OPEN, OffsetDateTime.now());
        complaint = complaints.saveAndFlush(complaint);
        authorization.audit(actor, RESOURCE, complaint.getComplaintId(), "COMPLAINT_SUBMIT", "ALLOWED", null, requestId);
        return toResponse(complaint);
    }

    public Page<ComplaintResponse> listOwn(int page, int size, String requestId) {
        PageRequest pageable = AdminInputs.pageRequest(page, size);
        Long actor = authorization.currentActor();
        Page<ComplaintResponse> result = complaints.findByUserIdOrderByCreatedAtDescComplaintIdDesc(actor, pageable)
                .map(this::toResponse);
        authorization.audit(actor, RESOURCE, null, "COMPLAINT_LIST_OWN", "ALLOWED", null, requestId);
        return result;
    }

    public Page<ComplaintResponse> listAdmin(ComplaintStatus status, int page, int size, String requestId) {
        PageRequest pageable = AdminInputs.pageRequest(page, size);
        Long actor = authorization.currentActor();
        authorization.requireAdmin(actor, AdminPermission.COMPLAINT_LIST, RESOURCE, null, requestId);
        Page<ComplaintResponse> result = AuthorizedPages.read(pageable,
                batch -> status == null ? complaints.findAllByOrderByCreatedAtDescComplaintIdDesc(batch)
                        : complaints.findByStatusOrderByCreatedAtDescComplaintIdDesc(status, batch),
                row -> authorization.mayAdminister(actor, AdminPermission.COMPLAINT_LIST, row.getComplaintId()), this::toResponse);
        authorization.audit(actor, RESOURCE, null, "COMPLAINT_LIST", "ALLOWED", null, requestId);
        return result;
    }

    public ComplaintResponse decide(Long id, ComplaintDecisionRequest request, String requestId) {
        AdminInputs.validateId(id);
        if (request == null || request.getStatus() == null || !AdminInputs.validText(request.getResolution())) {
            throw AdminInputs.invalid("A complaint status and resolution details are required.");
        }
        Long actor = authorization.currentActor();
        authorization.requireAdmin(actor, AdminPermission.COMPLAINT_DECIDE, RESOURCE, null, requestId);
        Complaint complaint = complaints.findByIdForUpdate(id).orElseThrow(() -> {
            authorization.audit(actor, RESOURCE, id, "COMPLAINT_DECIDE", "DENIED", "Missing resource", requestId);
            return new RecordException(HttpStatus.NOT_FOUND, "COMPLAINT_NOT_FOUND", "Complaint not found.");
        });
        authorization.requireAdmin(actor, AdminPermission.COMPLAINT_DECIDE, RESOURCE, id, requestId);
        ComplaintStatus next = request.getStatus();
        if (!allowedTransition(complaint.getStatus(), next)) {
            authorization.audit(actor, RESOURCE, id, "COMPLAINT_DECIDE", "DENIED", "Invalid status transition", requestId);
            throw new RecordException(HttpStatus.CONFLICT, "COMPLAINT_TRANSITION_INVALID", "Invalid complaint status transition.");
        }

        complaint.setStatus(next);
        if (next == ComplaintStatus.RESOLVED) {
            complaint.setResolvedBy(actor);
            complaint.setResolution(request.getResolution().strip());
            complaint.setResolvedAt(OffsetDateTime.now());
        }
        complaints.saveAndFlush(complaint);
        authorization.audit(actor, RESOURCE, id, "COMPLAINT_DECIDE", "ALLOWED",
                next.name() + ": " + request.getResolution().strip(), requestId);
        return toResponse(complaint);
    }

    private boolean allowedTransition(ComplaintStatus current, ComplaintStatus next) {
        return (current == ComplaintStatus.OPEN && (next == ComplaintStatus.IN_PROGRESS || next == ComplaintStatus.RESOLVED))
                || (current == ComplaintStatus.IN_PROGRESS && next == ComplaintStatus.RESOLVED);
    }

    private ComplaintResponse toResponse(Complaint complaint) {
        return new ComplaintResponse(complaint.getComplaintId(), complaint.getUserId(), complaint.getSubject(),
                complaint.getDescription(), complaint.getStatus(), complaint.getResolvedBy(), complaint.getResolution(),
                complaint.getCreatedAt(), complaint.getResolvedAt());
    }
}
