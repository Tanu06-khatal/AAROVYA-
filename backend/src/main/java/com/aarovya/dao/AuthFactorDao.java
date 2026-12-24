package com.aarovya.dao;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.aarovya.entities.AuthFactor;

import jakarta.persistence.LockModeType;

@Repository
public interface AuthFactorDao extends JpaRepository<AuthFactor, Long> {

	List<AuthFactor> findByUser_UserIdAndFactorTypeAndStatus(Long userId, String factorType, String status);

	boolean existsByUser_UserIdAndFactorTypeAndStatus(Long userId, String factorType, String status);

	@Lock(LockModeType.PESSIMISTIC_WRITE)
	@Query("SELECT a FROM AuthFactor a " + "WHERE a.factorId = :factorId")
	Optional<AuthFactor> findByFactorIdForUpdate(@Param("factorId") Long factorId);

	@Lock(LockModeType.PESSIMISTIC_WRITE)
	@Query("SELECT a FROM AuthFactor a " + "WHERE a.challengeHash = :challengeHash " + "AND a.factorType = :factorType")
	Optional<AuthFactor> findByChallengeHashForUpdate(@Param("challengeHash") String challengeHash,
			@Param("factorType") String factorType);

	@Query("SELECT a.user.userId FROM AuthFactor a " + "WHERE a.challengeHash = :challengeHash "
			+ "AND a.factorType = :factorType")
	Optional<Long> findUserIdByChallengeHash(@Param("challengeHash") String challengeHash,
			@Param("factorType") String factorType);

	@Query("SELECT a.user.userId FROM AuthFactor a " + "WHERE a.factorId = :factorId")
	Optional<Long> findUserIdByFactorId(@Param("factorId") Long factorId);
}