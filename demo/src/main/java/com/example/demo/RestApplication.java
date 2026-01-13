package com.example.demo;

import com.example.demo.rest.BookResource;
import com.example.demo.rest.LoanResource;
import com.example.demo.rest.UserResource;
import com.example.demo.util.CORSFilter;
import com.example.demo.util.ObjectMapperProducer;
import com.example.demo.util.SecurityProducer;
import jakarta.ws.rs.ApplicationPath;
import jakarta.ws.rs.core.Application;

import java.util.HashSet;
import java.util.Set;

@ApplicationPath("/api")
public class RestApplication extends Application {
    @Override
    public Set<Class<?>> getClasses() {
        Set<Class<?>> classes = new HashSet<>();
        classes.add(BookResource.class);
        classes.add(UserResource.class);
        classes.add(LoanResource.class);
        classes.add(CORSFilter.class);
        classes.add(ObjectMapperProducer.class);
        classes.add(SecurityProducer.class);
        return classes;
    }
}