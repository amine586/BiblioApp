package com.example.demo.service;

import com.example.demo.model.User;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.security.enterprise.identitystore.PasswordHash;
import jakarta.transaction.Transactional;

import java.util.Optional;

@ApplicationScoped
public class UserService {

    @PersistenceContext(unitName = "demo-pu")
    private EntityManager em;

    @Inject
    private PasswordHash passwordHash;

    @Transactional
    public User createUser(User user) {
        // Hash the password before persisting
        String hashedPassword = passwordHash.generate(user.getPassword().toCharArray());
        user.setPassword(hashedPassword);
        em.persist(user);
        return user;
    }

    public Optional<User> findByEmail(String email) {
        return em.createQuery("SELECT u FROM User u WHERE u.email = :email", User.class)
                .setParameter("email", email)
                .getResultStream()
                .findFirst();
    }

    public Optional<User> findById(Long id) {
        User user = em.find(User.class, id);
        return Optional.ofNullable(user);
    }
}
