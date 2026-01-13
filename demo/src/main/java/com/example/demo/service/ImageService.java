package com.example.demo.service;

import jakarta.enterprise.context.ApplicationScoped;
import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

@ApplicationScoped
public class ImageService {

    private final Path storageDirectory;

    public ImageService() {
        // Use environment variable for Docker compatibility, fallback to local path
        String uploadPath = System.getenv("UPLOAD_DIR");
        if (uploadPath == null || uploadPath.isBlank()) {
            uploadPath = "C:\\Users\\kokon\\IdeaProjects\\demo\\uploads";
        }
        this.storageDirectory = Paths.get(uploadPath);
        try {
            Files.createDirectories(storageDirectory);
            System.out.println("Image storage directory initialized at: " + storageDirectory.toAbsolutePath());
        } catch (IOException e) {
            throw new RuntimeException("Could not create storage directory", e);
        }
    }

    public String saveImage(InputStream imageStream, String fileName) throws IOException {
        String uniqueFileName = UUID.randomUUID().toString() + "_" + fileName;
        Path filePath = storageDirectory.resolve(uniqueFileName);
        Files.copy(imageStream, filePath, StandardCopyOption.REPLACE_EXISTING);
        return uniqueFileName;
    }

    public void deleteImage(String fileName) throws IOException {
        if (fileName == null || fileName.isBlank()) {
            return;
        }
        Path filePath = storageDirectory.resolve(fileName);
        if (Files.exists(filePath)) {
            Files.delete(filePath);
        }
    }

    public Path getImagePath(String fileName) {
        return storageDirectory.resolve(fileName);
    }
}
