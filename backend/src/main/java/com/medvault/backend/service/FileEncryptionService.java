package com.medvault.backend.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.SecureRandom;
import java.util.Base64;

@Service
public class FileEncryptionService {

    @Value("${medvault.encryption.key:MedVaultSecretKey123456789012345}")
    private String encryptionKey;

    private static final String ALGORITHM = "AES";
    private static final String TRANSFORMATION = "AES/ECB/PKCS5Padding";

    public byte[] encryptFile(byte[] fileData) throws Exception {
        SecretKeySpec secretKey = new SecretKeySpec(encryptionKey.getBytes(), ALGORITHM);
        Cipher cipher = Cipher.getInstance(TRANSFORMATION);
        cipher.init(Cipher.ENCRYPT_MODE, secretKey);
        return cipher.doFinal(fileData);
    }

    public byte[] decryptFile(byte[] encryptedData) throws Exception {
        SecretKeySpec secretKey = new SecretKeySpec(encryptionKey.getBytes(), ALGORITHM);
        Cipher cipher = Cipher.getInstance(TRANSFORMATION);
        cipher.init(Cipher.DECRYPT_MODE, secretKey);
        return cipher.doFinal(encryptedData);
    }

    public void encryptAndSaveFile(byte[] fileData, Path filePath) throws Exception {
        byte[] encryptedData = encryptFile(fileData);
        Files.write(filePath, encryptedData);
    }

    public byte[] loadAndDecryptFile(Path filePath) throws Exception {
        byte[] encryptedData = Files.readAllBytes(filePath);
        return decryptFile(encryptedData);
    }
}