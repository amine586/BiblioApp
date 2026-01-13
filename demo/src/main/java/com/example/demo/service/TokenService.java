package com.example.demo.service;

import com.example.demo.model.User;
import org.jose4j.jwk.RsaJsonWebKey;
import org.jose4j.jwk.RsaJwkGenerator;
import org.jose4j.jws.AlgorithmIdentifiers;
import org.jose4j.jws.JsonWebSignature;
import org.jose4j.jwt.JwtClaims;
import org.jose4j.lang.JoseException;

import jakarta.enterprise.context.ApplicationScoped;
import java.util.Arrays;
// import java.util.HashSet; // Removed this import

@ApplicationScoped
public class TokenService {

    private RsaJsonWebKey rsaJsonWebKey;

    public TokenService() {
        try {
            // Generate a new RSA key pair, which will be used for signing and verifying
            // JWTs
            this.rsaJsonWebKey = RsaJwkGenerator.generateJwk(2048);
            this.rsaJsonWebKey.setKeyId("k1"); // Set a key ID
        } catch (JoseException e) {
            throw new RuntimeException("Failed to generate RSA key for JWT signing", e);
        }
    }

    public String generateToken(User user) throws JoseException {
        JwtClaims claims = new JwtClaims();
        claims.setIssuer("library-app"); // Who creates the token and signs it
        claims.setAudience("frontend-app"); // Who the token is intended for
        claims.setExpirationTimeMinutesInTheFuture(60); // Token expires in 60 minutes
        claims.setIssuedAtToNow(); // When the token was issued/created (now)
        claims.setJwtId(java.util.UUID.randomUUID().toString()); // A unique identifier for the JWT

        claims.setSubject(user.getEmail()); // The principal about whom the token is issued
        claims.setClaim("upn", user.getEmail()); // User Principal Name
        claims.setClaim("email", user.getEmail());
        claims.setClaim("userId", user.getId()); // User ID for easy access in frontend
        // Correct way to set groups for Jose4j JwtClaims
        claims.setStringListClaim("groups", Arrays.asList(user.getRole())); // User's roles

        JsonWebSignature jws = new JsonWebSignature();
        jws.setPayload(claims.toJson());
        jws.setKey(rsaJsonWebKey.getPrivateKey()); // Sign with our private key
        jws.setKeyIdHeaderValue(rsaJsonWebKey.getKeyId());
        jws.setAlgorithmHeaderValue(AlgorithmIdentifiers.RSA_USING_SHA256); // The signature algorithm

        return jws.getCompactSerialization();
    }
}
