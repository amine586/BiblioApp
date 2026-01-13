package com.example.demo.util;

import jakarta.annotation.Priority;
import jakarta.ws.rs.Priorities;
import jakarta.ws.rs.container.ContainerRequestContext;
import jakarta.ws.rs.container.ContainerRequestFilter;
import jakarta.ws.rs.container.ContainerResponseContext;
import jakarta.ws.rs.container.ContainerResponseFilter;
import jakarta.ws.rs.container.PreMatching;
import jakarta.ws.rs.core.MultivaluedMap;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.ext.Provider;

import java.io.IOException;
import java.util.Set;
import java.util.logging.Logger;

// Handles both preflight (OPTIONS) and actual requests, and only allows known front-end origins.
@Provider
@PreMatching
@Priority(Priorities.AUTHENTICATION)
public class CORSFilter implements ContainerRequestFilter, ContainerResponseFilter {

    private static final Logger LOG = Logger.getLogger(CORSFilter.class.getName());

    private static final Set<String> ALLOWED_ORIGINS = Set.of("http://localhost:4200");

    @Override
    public void filter(ContainerRequestContext requestContext) throws IOException {
        String origin = requestContext.getHeaderString("Origin");
        requestContext.setProperty("cors.origin", origin);
        boolean allowed = isAllowedOrigin(origin);

        if ("OPTIONS".equalsIgnoreCase(requestContext.getMethod())) {
            if (!allowed) {
                // Explicitly fail preflight for disallowed origins so the browser does not
                // retry endlessly.
                LOG.info(() -> "CORS preflight blocked for origin=" + origin);
                requestContext.abortWith(Response.status(Response.Status.FORBIDDEN)
                        .header("Vary", "Origin")
                        .build());
                return;
            }

            LOG.info(() -> "CORS preflight allowed for origin=" + origin);
            Response.ResponseBuilder builder = Response.ok();
            addCorsHeaders(builder, origin);
            builder.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
                    .header("Access-Control-Allow-Headers",
                            "Origin, Content-Type, Accept, Authorization")
                    .header("Access-Control-Max-Age", "3600")
                    .header("Access-Control-Allow-Credentials", "true");
            requestContext.abortWith(builder.build());
        }
    }

    @Override
    public void filter(ContainerRequestContext requestContext,
            ContainerResponseContext responseContext) throws IOException {
        String origin = (String) requestContext.getProperty("cors.origin");
        if (isAllowedOrigin(origin)) {
            LOG.fine(() -> "CORS response allowed for origin=" + origin);
            addCorsHeaders(responseContext.getHeaders(), origin);
            responseContext.getHeaders().putSingle("Access-Control-Allow-Methods",
                    "GET, POST, PUT, DELETE, OPTIONS");
            responseContext.getHeaders().putSingle("Access-Control-Allow-Headers",
                    "Origin, Content-Type, Accept, Authorization");
            responseContext.getHeaders().putSingle("Access-Control-Allow-Credentials", "true");
        } else {
            LOG.fine(() -> "CORS response skipped for origin=" + origin);
        }
    }

    private static boolean isAllowedOrigin(String origin) {
        return origin != null && ALLOWED_ORIGINS.contains(origin);
    }

    private static void addCorsHeaders(Response.ResponseBuilder builder, String origin) {
        builder.header("Access-Control-Allow-Origin", origin)
                .header("Vary", "Origin");
    }

    private static void addCorsHeaders(MultivaluedMap<String, Object> headers, String origin) {
        headers.putSingle("Access-Control-Allow-Origin", origin);
        headers.putSingle("Vary", "Origin");
    }
}
