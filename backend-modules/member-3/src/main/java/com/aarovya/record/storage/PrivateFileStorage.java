package com.aarovya.record.storage;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.file.Files;
import java.nio.file.LinkOption;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;
import java.util.Locale;
import java.util.UUID;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.web.multipart.MultipartFile;

import com.aarovya.record.exception.RecordException;
import com.aarovya.record.integration.RecordMalwareScanner;

@Component
public class PrivateFileStorage {

    public static final long MAX_FILE_SIZE = 20L * 1024 * 1024;
    private static final Logger LOGGER = LoggerFactory.getLogger(PrivateFileStorage.class);

    private final Path root;

    public PrivateFileStorage(@Value("${aarovya.storage.root}") String root) {
        this.root = Path.of(root).toAbsolutePath().normalize();
    }

    public StoredFile store(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new RecordException(HttpStatus.BAD_REQUEST, "EMPTY_FILE", "A non-empty file is required.");
        }
        if (file.getSize() > MAX_FILE_SIZE) {
            throw fileTooLarge();
        }

        String fileName = safeFileName(file.getOriginalFilename());
        String fileType = file.getContentType();
        if (fileType != null) {
            fileType = fileType.toLowerCase(Locale.ROOT);
        }
        String storageKey = UUID.randomUUID().toString();
        Path target = resolve(storageKey);
        boolean created = false;

        try (InputStream input = file.getInputStream()) {
            byte[] header = input.readNBytes(8);
            if (!matchesSignature(fileType, header)) {
                throw new RecordException(HttpStatus.UNSUPPORTED_MEDIA_TYPE, "INVALID_FILE_TYPE",
                        "Only PDF, PNG and JPEG files with matching signatures are supported.");
            }

            requireTrustedAncestors();
            Files.createDirectories(root);
            requireTrustedRoot();
            MessageDigest checksum = sha256();
            long total = header.length;
            try (OutputStream output = Files.newOutputStream(target, StandardOpenOption.CREATE_NEW,
                    StandardOpenOption.WRITE)) {
                created = true;
                output.write(header);
                checksum.update(header);

                byte[] buffer = new byte[8192];
                int count;
                while ((count = input.read(buffer)) != -1) {
                    total += count;
                    if (total > MAX_FILE_SIZE) {
                        throw fileTooLarge();
                    }
                    output.write(buffer, 0, count);
                    checksum.update(buffer, 0, count);
                }
            }
            return new StoredFile(storageKey, fileName, fileType, total,
                    HexFormat.of().formatHex(checksum.digest()));
        } catch (IOException | RuntimeException ex) {
            if (created) {
                delete(storageKey);
            }
            if (ex instanceof RecordException recordException) {
                throw recordException;
            }
            throw new RecordException(HttpStatus.SERVICE_UNAVAILABLE, "STORAGE_UNAVAILABLE",
                    "Private file storage is unavailable.");
        }
    }

    /** Store and scan private content in the caller's database transaction. */
    public StoredFile storeAndScan(MultipartFile file, RecordMalwareScanner scanner) {
        if (scanner == null) {
            throw new RecordException(HttpStatus.SERVICE_UNAVAILABLE, "DEPENDENCY_UNAVAILABLE", "Malware scanner is unavailable.");
        }
        if (!TransactionSynchronizationManager.isActualTransactionActive()
                || !TransactionSynchronizationManager.isSynchronizationActive()) {
            throw new RecordException(HttpStatus.SERVICE_UNAVAILABLE, "DEPENDENCY_UNAVAILABLE", "File transaction is unavailable.");
        }
        StoredFile stored = store(file);
        // A database rollback cannot remove files by itself.
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCompletion(int status) {
                if (status == STATUS_ROLLED_BACK) {
                    delete(stored.getStorageKey());
                }
            }
        });
        boolean clean;
        try {
            clean = scanner.isClean(getPath(stored.getStorageKey()));
        } catch (RuntimeException ex) {
            throw new RecordException(HttpStatus.SERVICE_UNAVAILABLE, "DEPENDENCY_UNAVAILABLE", "Malware scanner is unavailable.");
        }
        if (!clean) {
            throw new RecordException(HttpStatus.BAD_REQUEST, "FILE_REJECTED", "File did not pass the malware scan.");
        }
        getVerifiedPath(stored.getStorageKey(), stored.getFileSize(), stored.getChecksum());
        return stored;
    }

    public Path getPath(String storageKey) {
        Path path = resolve(storageKey);
        requireTrustedRoot();
        if (!Files.isRegularFile(path, LinkOption.NOFOLLOW_LINKS) || !Files.isReadable(path)) {
            throw new RecordException(HttpStatus.SERVICE_UNAVAILABLE, "FILE_UNAVAILABLE",
                    "The stored file is unavailable.");
        }
        return path;
    }

    public Path getVerifiedPath(String storageKey, long expectedSize, String expectedChecksum) {
        Path path = getPath(storageKey);
        try (InputStream input = Files.newInputStream(path, LinkOption.NOFOLLOW_LINKS)) {
            if (expectedSize <= 0 || expectedSize > MAX_FILE_SIZE || Files.size(path) != expectedSize)
                throw integrityFailure();
            MessageDigest digest = sha256();
            byte[] buffer = new byte[8192];
            long total = 0;
            int count;
            while ((count = input.read(buffer)) != -1) {
                total += count;
                if (total > expectedSize) throw integrityFailure();
                digest.update(buffer, 0, count);
            }
            if (total != expectedSize || !HexFormat.of().formatHex(digest.digest()).equals(expectedChecksum))
                throw integrityFailure();
            return path;
        } catch (IOException ex) {
            throw integrityFailure();
        }
    }

    public Resource readVerified(String storageKey, long size, String checksum) {
        return new FileSystemResource(getVerifiedPath(storageKey, size, checksum));
    }

    private void requireTrustedRoot() {
        try {
            if (!Files.isDirectory(root, LinkOption.NOFOLLOW_LINKS) || !root.toRealPath().equals(root))
                throw integrityFailure();
            requireTrustedAncestors();
        } catch (IOException ex) {
            throw integrityFailure();
        }
    }

    private void requireTrustedAncestors() {
        try {
            for (Path parent = root; parent != null; parent = parent.getParent()) {
                if (Files.isSymbolicLink(parent) || (Files.exists(parent, LinkOption.NOFOLLOW_LINKS)
                        && !parent.toRealPath().equals(parent))) throw integrityFailure();
            }
        } catch (IOException ex) {
            throw integrityFailure();
        }
    }

    private RecordException integrityFailure() {
        return new RecordException(HttpStatus.SERVICE_UNAVAILABLE, "FILE_INTEGRITY_FAILURE",
                "The private file cannot be verified.");
    }

    public void delete(String storageKey) {
        try {
            if (!Files.exists(root, LinkOption.NOFOLLOW_LINKS)) return;
            requireTrustedRoot();
            Files.deleteIfExists(resolve(storageKey));
        } catch (IOException | RecordException ex) {
            LOGGER.warn("A private record file could not be removed. Storage reconciliation is required.");
        }
    }

    private Path resolve(String storageKey) {
        try {
            if (!UUID.fromString(storageKey).toString().equals(storageKey)) {
                throw new IllegalArgumentException();
            }
            return root.resolve(storageKey);
        } catch (IllegalArgumentException | NullPointerException ex) {
            throw new RecordException(HttpStatus.BAD_REQUEST, "INVALID_STORAGE_KEY", "Invalid storage key.");
        }
    }

    private String safeFileName(String original) {
        if (original == null) {
            throw new RecordException(HttpStatus.BAD_REQUEST, "INVALID_FILE_NAME", "A file name is required.");
        }
        String name = original.replace('\\', '/');
        name = name.substring(name.lastIndexOf('/') + 1).trim();
        if (name.isEmpty() || name.length() > 255 || name.equals(".") || name.equals("..")) {
            throw new RecordException(HttpStatus.BAD_REQUEST, "INVALID_FILE_NAME", "Invalid file name.");
        }
        for (int i = 0; i < name.length(); i++) {
            if (Character.isISOControl(name.charAt(i))) {
                throw new RecordException(HttpStatus.BAD_REQUEST, "INVALID_FILE_NAME", "Invalid file name.");
            }
        }
        return name;
    }

    private boolean matchesSignature(String type, byte[] header) {
        if ("application/pdf".equals(type)) {
            return startsWith(header, new byte[] {'%', 'P', 'D', 'F', '-'});
        }
        if ("image/png".equals(type)) {
            return startsWith(header, new byte[] {(byte) 0x89, 'P', 'N', 'G', 13, 10, 26, 10});
        }
        if ("image/jpeg".equals(type)) {
            return startsWith(header, new byte[] {(byte) 0xff, (byte) 0xd8, (byte) 0xff});
        }
        return false;
    }

    private boolean startsWith(byte[] header, byte[] signature) {
        if (header.length < signature.length) {
            return false;
        }
        for (int i = 0; i < signature.length; i++) {
            if (header[i] != signature[i]) {
                return false;
            }
        }
        return true;
    }

    private MessageDigest sha256() {
        try {
            return MessageDigest.getInstance("SHA-256");
        } catch (NoSuchAlgorithmException ex) {
            throw new IllegalStateException("SHA-256 is unavailable.", ex);
        }
    }

    private RecordException fileTooLarge() {
        return new RecordException(HttpStatus.PAYLOAD_TOO_LARGE, "FILE_TOO_LARGE", "File exceeds 20 MiB.");
    }
}
