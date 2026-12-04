package net.desmond.bankingApp.repository;

import net.desmond.bankingApp.entity.AdminAccessRequest;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AdminAccessRequestRepository extends JpaRepository<AdminAccessRequest, Long> {
    boolean existsByAccountIdAndStatus(Long accountId, String status);

    List<AdminAccessRequest> findByAccountIdOrderByRequestedAtDesc(Long accountId);

    List<AdminAccessRequest> findAllByOrderByRequestedAtDesc();
}
