
package com.aarovya.consultation.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.aarovya.consultation.entity.ClinicalNote;
import com.aarovya.consultation.enums.ClinicalNoteStatus;

import jakarta.persistence.LockModeType;

@Repository
public interface ClinicalNoteRepository
        extends JpaRepository<ClinicalNote, Long> {


    // Find clinical notes of a consultation

    Page<ClinicalNote>
        findByConsultation_ConsultationIdOrderByCreatedAtDesc(
            Long consultationId,
            Pageable pageable);


    // Find consultation notes by status

    Page<ClinicalNote>
        findByConsultation_ConsultationIdAndStatusOrderByCreatedAtDesc(
            Long consultationId,
            ClinicalNoteStatus status,
            Pageable pageable);


    // Find notes created by a doctor

    Page<ClinicalNote>
        findByDoctor_DoctorIdOrderByCreatedAtDesc(
            Long doctorId,
            Pageable pageable);


    // Find doctor notes by status

    Page<ClinicalNote>
        findByDoctor_DoctorIdAndStatusOrderByCreatedAtDesc(
            Long doctorId,
            ClinicalNoteStatus status,
            Pageable pageable);


    // Find note belonging to a consultation

    Optional<ClinicalNote>
        findByNoteIdAndConsultation_ConsultationId(
            Long noteId,
            Long consultationId);


    // Find note belonging to a doctor

    Optional<ClinicalNote>
        findByNoteIdAndDoctor_DoctorId(
            Long noteId,
            Long doctorId);


    // Find revisions of a clinical note

    List<ClinicalNote>
        findByPreviousNote_NoteIdOrderByCreatedAtAsc(
            Long previousNoteId);


    // Check whether a note already has a revision

    boolean existsByPreviousNote_NoteId(
            Long previousNoteId);


    // Find latest note of a consultation

    Optional<ClinicalNote>
        findFirstByConsultation_ConsultationIdOrderByCreatedAtDescNoteIdDesc(
            Long consultationId);


    // Count clinical notes by consultation and status

    long countByConsultation_ConsultationIdAndStatus(
            Long consultationId,
            ClinicalNoteStatus status);


    // Count clinical notes by doctor and status

    long countByDoctor_DoctorIdAndStatus(
            Long doctorId,
            ClinicalNoteStatus status);


    // Lock clinical note during finalization

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
        SELECT n
        FROM ClinicalNote n
        WHERE n.noteId = :noteId
        """)
    Optional<ClinicalNote> findByIdForUpdate(

            @Param("noteId")
            Long noteId);

}
