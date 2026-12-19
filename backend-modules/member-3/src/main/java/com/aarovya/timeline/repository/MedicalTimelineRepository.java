package com.aarovya.timeline.repository;

import java.time.OffsetDateTime;

import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Slice;
import org.springframework.data.jpa.repository.JpaRepository;

import com.aarovya.timeline.entity.MedicalTimeline;

public interface MedicalTimelineRepository extends JpaRepository<MedicalTimeline, Long> {

    Slice<MedicalTimeline> findByPatientIdOrderByEventDateDescTimelineIdDesc(Long patientId, Pageable pageable);

    Slice<MedicalTimeline> findByPatientIdAndEventDateGreaterThanEqualOrderByEventDateDescTimelineIdDesc(
            Long patientId, OffsetDateTime from, Pageable pageable);

    Slice<MedicalTimeline> findByPatientIdAndEventDateLessThanOrderByEventDateDescTimelineIdDesc(
            Long patientId, OffsetDateTime until, Pageable pageable);

    Slice<MedicalTimeline> findByPatientIdAndEventDateGreaterThanEqualAndEventDateLessThanOrderByEventDateDescTimelineIdDesc(
            Long patientId, OffsetDateTime from, OffsetDateTime until, Pageable pageable);
}
