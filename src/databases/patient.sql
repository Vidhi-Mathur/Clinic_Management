CREATE TABLE IF NOT EXISTS patients (
    patientId INT PRIMARY KEY,
    dob DATE,
    bloodGroup VARCHAR(5),
    allergies TEXT,
    FOREIGN KEY (patientId) REFERENCES users(userId)
        ON DELETE CASCADE
);