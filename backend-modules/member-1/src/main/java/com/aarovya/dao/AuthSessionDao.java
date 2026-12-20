package com.aarovya.dao;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.aarovya.entities.AuthSession;

import jakarta.persistence.LockModeType;

@Repository
public interface AuthSessionDao extends JpaRepository<AuthSession, Long> {

	Optional<AuthSession> findByTokenHash(String tokenHash);

	List<AuthSession> findByUser_UserIdAndRevokedAtIsNull(Long userId);

	@Lock(LockModeType.PESSIMISTIC_WRITE)
	@Query("SELECT s FROM AuthSession s WHERE s.tokenHash = :tokenHash")
	Optional<AuthSession> findByTokenHashForUpdate(@Param("tokenHash") String tokenHash);

	boolean existsBySessionIdAndUser_UserIdAndRevokedAtIsNullAndExpiresAtGreaterThan(Long sessionId, Long userId,
			OffsetDateTime currentTime);
}