package com.aarovya.util;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Locale;
import java.util.UUID;

import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

import com.aarovya.exception.ResourceNotFoundException;

@Component
public class FileStorageUtil {

    private final Path storageLocation;

    public FileStorageUtil(Path fileStorageLocation) {
        this.storageLocation = fileStorageLocation;

        try {
            Files.createDirectories(this.storageLocation);
        } catch (IOException e) {
            throw new RuntimeException(
                    "Could not create storage directory", e);
        }
    }

    public String storeFile(MultipartFile file) {

        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("File is empty");
        }

        String originalFileName = Path.of(
                file.getOriginalFilename() == null
                        ? "document"
                        : file.getOriginalFilename())
                .getFileName().toString();

        String extension = "";

        int dotIndex = originalFileName.lastIndexOf('.');

        if (dotIndex >= 0) {
            extension = originalFileName.substring(dotIndex)
                    .toLowerCase(Locale.ROOT);
        }

        if (!extension.equals(".pdf")
                && !extension.equals(".jpg")
                && !extension.equals(".jpeg")
                && !extension.equals(".png")) {

            throw new IllegalArgumentException(
                    "Unsupported file extension");
        }

        validateFileContent(file, extension);

        String storedFileName = UUID.randomUUID() + extension;

        Path targetPath = storageLocation
                .resolve(storedFileName).normalize();

        if (!targetPath.startsWith(storageLocation)) {
            throw new IllegalArgumentException("Invalid file path");
        }

        try (InputStream inputStream = file.getInputStream()) {

            Files.copy(inputStream, targetPath);

            return targetPath.toString();

        } catch (IOException e) {
            throw new RuntimeException("Could not store file", e);
        }
    }

    private void validateFileContent(
            MultipartFile file, String extension) {

        try (InputStream inputStream = file.getInputStream()) {

            byte[] header = inputStream.readNBytes(8);

            boolean valid = false;

            if (extension.equals(".pdf")) {

                valid = header.length >= 5
                        && header[0] == 0x25
                        && header[1] == 0x50
                        && header[2] == 0x44
                        && header[3] == 0x46
                        && header[4] == 0x2D;

            } else if (extension.equals(".jpg")
                    || extension.equals(".jpeg")) {

                valid = header.length >= 3
                        && header[0] == (byte) 0xFF
                        && header[1] == (byte) 0xD8
                        && header[2] == (byte) 0xFF;

            } else if (extension.equals(".png")) {

                valid = header.length >= 8
                        && header[0] == (byte) 0x89
                        && header[1] == 0x50
                        && header[2] == 0x4E
                        && header[3] == 0x47
                        && header[4] == 0x0D
                        && header[5] == 0x0A
                        && header[6] == 0x1A
                        && header[7] == 0x0A;
            }

            if (!valid) {
                throw new IllegalArgumentException(
                        "File content does not match its extension");
            }

        } catch (IOException e) {
            throw new RuntimeException(
                    "Could not validate file content", e);
        }
    }

    public byte[] loadFile(String storagePath) {

        try {
            Path filePath = Path.of(storagePath)
                    .toAbsolutePath().normalize();

            if (!filePath.startsWith(storageLocation)) {
                throw new IllegalArgumentException(
                        "Invalid file path");
            }

            if (!Files.isRegularFile(filePath)) {
                throw new ResourceNotFoundException(
                        "File not found");
            }

            Path realPath = filePath.toRealPath();

            if (!realPath.startsWith(
                    storageLocation.toRealPath())) {

                throw new IllegalArgumentException(
                        "Invalid file path");
            }

            return Files.readAllBytes(realPath);

        } catch (IOException e) {
            throw new RuntimeException(
                    "Could not read file", e);
        }
    }
}