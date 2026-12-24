package com.aarovya.ai.repository;

import java.util.Optional;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import jakarta.persistence.LockModeType;
import com.aarovya.ai.entity.AiConversation;

public interface AiConversationRepository extends JpaRepository<AiConversation, Long> {
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select c from AiConversation c where c.conversationId = :id")
    Optional<AiConversation> findByIdForUpdate(@Param("id") Long id);
}
