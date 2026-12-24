package com.aarovya.dao;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.aarovya.entities.User;

import jakarta.persistence.LockModeType;

@Repository
public interface UserDao extends JpaRepository<User, Long> {

	org.springframework.data.domain.Page<User> findByStatus(String status, org.springframework.data.domain.Pageable pageable);
	long countByStatus(String status);

	Optional<User> findByEmail(String email);

	boolean existsByEmail(String email);

	boolean existsByPhoneNumber(String phoneNumber);

	boolean existsByPhoneNumberAndUserIdNot(String phoneNumber, Long userId);

	@Lock(LockModeType.PESSIMISTIC_WRITE)
	@Query("SELECT u FROM User u WHERE u.userId = :userId")
	Optional<User> findByUserIdForUpdate(@Param("userId") Long userId);
}