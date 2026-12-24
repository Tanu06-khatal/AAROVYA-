package com.aarovya.record;

import static org.junit.jupiter.api.Assertions.*;

import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.MessageDigest;
import java.util.HexFormat;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.http.HttpStatus;
import org.springframework.mock.web.MockMultipartFile;

import com.aarovya.record.exception.RecordException;
import com.aarovya.record.storage.PrivateFileStorage;
import com.aarovya.record.storage.StoredFile;

class PrivateFileStorageTests {

    @TempDir
    Path root;

    private PrivateFileStorage storage;

    @BeforeEach
    void setUp() {
        storage = new PrivateFileStorage(root.toString());
    }

    @Test
    void storesPdfWithRandomKeyAndSha256() throws Exception {
        byte[] bytes = "%PDF-1.7\nSynthetic report".getBytes(StandardCharsets.UTF_8);
        StoredFile first = storage.store(new MockMultipartFile("file", "../../report.pdf", "application/pdf", bytes));
        StoredFile second = storage.store(new MockMultipartFile("file", "report.pdf", "application/pdf", bytes));
        assertEquals("report.pdf", first.getFileName());
        assertNotEquals(first.getStorageKey(), second.getStorageKey());
        assertEquals(HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(bytes)), first.getChecksum());
        assertArrayEquals(bytes, Files.readAllBytes(storage.getPath(first.getStorageKey())));
        storage.delete(first.getStorageKey());
        assertFalse(Files.exists(root.resolve(first.getStorageKey())));
        assertTrue(Files.exists(root.resolve(second.getStorageKey())));
    }

    @Test
    void acceptsPngAndJpegSignatures() {
        byte[] png = {(byte) 0x89, 'P', 'N', 'G', 13, 10, 26, 10, 1};
        byte[] jpeg = {(byte) 0xff, (byte) 0xd8, (byte) 0xff, 1};
        assertEquals("image/png", storage.store(new MockMultipartFile("file", "record.png", "image/png", png)).getFileType());
        assertEquals("image/jpeg", storage.store(new MockMultipartFile("file", "record.jpg", "image/jpeg", jpeg)).getFileType());
    }

    @Test
    void rejectsEmptyUnsupportedAndMismatchedFiles() throws Exception {
        assertStatus(HttpStatus.BAD_REQUEST, new MockMultipartFile("file", "empty.pdf", "application/pdf", new byte[0]));
        assertStatus(HttpStatus.UNSUPPORTED_MEDIA_TYPE,
                new MockMultipartFile("file", "report.exe", "application/octet-stream", new byte[] {1, 2, 3}));
        assertStatus(HttpStatus.UNSUPPORTED_MEDIA_TYPE,
                new MockMultipartFile("file", "fake.pdf", "application/pdf", "not a PDF".getBytes(StandardCharsets.UTF_8)));
        assertEquals(0, fileCount());
    }

    @Test
    void rejectsDeclaredOversizedFile() throws Exception {
        byte[] bytes = new byte[(int) PrivateFileStorage.MAX_FILE_SIZE + 1];
        assertStatus(HttpStatus.PAYLOAD_TOO_LARGE, new MockMultipartFile("file", "large.pdf", "application/pdf", bytes));
        assertEquals(0, fileCount());
    }

    @Test
    void checksActualSizeAndRemovesPartiallyWrittenFile() throws Exception {
        byte[] bytes = new byte[(int) PrivateFileStorage.MAX_FILE_SIZE + 1];
        System.arraycopy("%PDF-".getBytes(StandardCharsets.UTF_8), 0, bytes, 0, 5);
        MockMultipartFile file = new MockMultipartFile("file", "large.pdf", "application/pdf", bytes) {
            @Override
            public long getSize() {
                return 8;
            }
        };
        assertStatus(HttpStatus.PAYLOAD_TOO_LARGE, file);
        assertEquals(0, fileCount());
    }

    @Test
    void rejectsInvalidStorageKey() {
        assertThrows(RecordException.class, () -> storage.getVerifiedPath("../record.pdf", 1, "x"));
    }

    @Test
    void verifiedReadRejectsSameLengthTampering() throws Exception {
        byte[] bytes = "%PDF-1.7 Synthetic bytes".getBytes(StandardCharsets.UTF_8);
        StoredFile file = storage.store(new MockMultipartFile("file", "synthetic.pdf", "application/pdf", bytes));
        try (var input = storage.readVerified(file.getStorageKey(), file.getFileSize(), file.getChecksum()).getInputStream()) {
            assertArrayEquals(bytes, input.readAllBytes());
        }
        bytes[bytes.length - 1] ^= 1;
        Files.write(root.resolve(file.getStorageKey()), bytes);
        assertEquals(HttpStatus.SERVICE_UNAVAILABLE, assertThrows(RecordException.class,
                () -> storage.readVerified(file.getStorageKey(), file.getFileSize(), file.getChecksum())).getStatus());
    }

    private void assertStatus(HttpStatus status, MockMultipartFile file) {
        assertEquals(status, assertThrows(RecordException.class, () -> storage.store(file)).getStatus());
    }

    private long fileCount() throws Exception {
        try (var paths = Files.list(root)) {
            return paths.count();
        }
    }
}
