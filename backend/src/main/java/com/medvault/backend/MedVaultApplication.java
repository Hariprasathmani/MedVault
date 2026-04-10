package com.medvault.backend;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class MedVaultApplication {

    public static void main(String[] args) {
        SpringApplication.run(MedVaultApplication.class, args);
    }

}
