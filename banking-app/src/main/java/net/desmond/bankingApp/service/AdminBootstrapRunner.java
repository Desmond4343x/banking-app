package net.desmond.bankingApp.service;

import net.desmond.bankingApp.entity.Account;
import net.desmond.bankingApp.mapper.Mapper;
import net.desmond.bankingApp.repository.AccountRepository;
import net.desmond.bankingApp.secureVault.AccountCredRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

@Component
public class AdminBootstrapRunner implements ApplicationRunner {
    private final AccountRepository accountRepository;
    private final AccountCredRepository accountCredRepository;

    @Value("${ADMIN_BOOTSTRAP_ACCOUNT_ID:}")
    private String bootstrapAccountId;

    public AdminBootstrapRunner(AccountRepository accountRepository, AccountCredRepository accountCredRepository) {
        this.accountRepository = accountRepository;
        this.accountCredRepository = accountCredRepository;
    }

    @Override
    public void run(ApplicationArguments args) throws Exception {
        if (bootstrapAccountId == null || bootstrapAccountId.isBlank()) {
            return;
        }

        Long accountId = Long.valueOf(bootstrapAccountId);
        Account storedAccount = accountRepository.findById(accountId)
                .orElseThrow(() -> new IllegalStateException("Bootstrap account does not exist: " + accountId));
        Account account = Mapper.mapToDecryptedAccount(storedAccount, accountCredRepository);
        boolean verified = "verified".equalsIgnoreCase(account.getVerificationStatus());
        account.setRole("admin");
        accountRepository.save(Mapper.mapToEncryptedAccount(account, accountCredRepository));
        System.out.println("Promoted account " + accountId + " to admin. Verified=" + verified);
    }
}
