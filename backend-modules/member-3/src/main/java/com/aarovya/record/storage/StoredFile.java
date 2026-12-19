package com.aarovya.record.storage;

public class StoredFile {

    private String storageKey;

    private String fileName;

    private String fileType;

    private long fileSize;

    private String checksum;

    public StoredFile() {
    }

    public StoredFile(String storageKey, String fileName, String fileType, long fileSize, String checksum) {
        this.storageKey = storageKey;
        this.fileName = fileName;
        this.fileType = fileType;
        this.fileSize = fileSize;
        this.checksum = checksum;
    }

    public String getStorageKey() {
        return storageKey;
    }

    public void setStorageKey(String storageKey) {
        this.storageKey = storageKey;
    }

    public String getFileName() {
        return fileName;
    }

    public void setFileName(String fileName) {
        this.fileName = fileName;
    }

    public String getFileType() {
        return fileType;
    }

    public void setFileType(String fileType) {
        this.fileType = fileType;
    }

    public long getFileSize() {
        return fileSize;
    }

    public void setFileSize(long fileSize) {
        this.fileSize = fileSize;
    }

    public String getChecksum() {
        return checksum;
    }

    public void setChecksum(String checksum) {
        this.checksum = checksum;
    }

}
