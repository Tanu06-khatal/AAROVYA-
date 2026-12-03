package com.aarovya.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.aarovya.entities.RecordCategory;

@Repository
public interface RecordCategoryRepository extends JpaRepository<RecordCategory, Long> {

	Optional<RecordCategory> findByCategoryName(String categoryName);

	List<RecordCategory> findByActiveTrue();

	boolean existsByCategoryName(String categoryName);

	Optional<RecordCategory> findByCategoryIdAndActiveTrue(Long categoryId);
}