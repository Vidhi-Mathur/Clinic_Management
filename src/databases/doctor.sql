CREATE TABLE IF NOT EXISTS doctors (
    doctorId INT PRIMARY KEY,
    specialization VARCHAR(100) NOT NULL,
    FOREIGN KEY (doctorId) REFERENCES users(userId)
        ON DELETE CASCADE
);