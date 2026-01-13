package com.example.demo.util;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.enterprise.inject.Produces;
import jakarta.security.enterprise.identitystore.PasswordHash;

import javax.crypto.SecretKeyFactory;
import javax.crypto.spec.PBEKeySpec;
import java.security.NoSuchAlgorithmException;
import java.security.spec.InvalidKeySpecException;
import java.util.Base64;
import java.util.Map;

@ApplicationScoped
public class SecurityProducer {

    @Produces
    public PasswordHash producePasswordHash() {
        return new SimplePasswordHash();
    }

    private static class SimplePasswordHash implements PasswordHash {
        private static final String ALGORITHM = "PBKDF2WithHmacSHA256";
        private static final int ITERATIONS = 2048;
        private static final int KEY_LENGTH = 256;

        @Override
        public void initialize(Map<String, String> parameters) {
            // No additional configuration needed
        }

        @Override
        public String generate(char[] password) {
            try {
                byte[] salt = "static-salt-for-demo".getBytes(); // In production, use a random salt
                PBEKeySpec spec = new PBEKeySpec(password, salt, ITERATIONS, KEY_LENGTH);
                SecretKeyFactory factory = SecretKeyFactory.getInstance(ALGORITHM);
                byte[] hash = factory.generateSecret(spec).getEncoded();
                return Base64.getEncoder().encodeToString(hash);
            } catch (NoSuchAlgorithmException | InvalidKeySpecException e) {
                throw new RuntimeException("Error generating password hash", e);
            }
        }

        @Override
        public boolean verify(char[] password, String hashedPassword) {
            String newHash = generate(password);
            return newHash.equals(hashedPassword);
        }
    }
}
