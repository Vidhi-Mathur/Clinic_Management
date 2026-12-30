CREATE TABLE IF NOT EXISTS appointments (
    appointmentId INT PRIMARY KEY AUTO_INCREMENT,
    patientId INT NOT NULL,
    doctorId INT NOT NULL,
    appointmentDate DATETIME NOT NULL,
    reason TEXT NOT NULL,
    status ENUM('REQUESTED', 'ACCEPTED', 'REJECTED', 'COMPLETED') NOT NULL DEFAULT 'REQUESTED',
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_appointment_patient FOREIGN KEY (patientId) REFERENCES patients(patientId)
        ON DELETE CASCADE,
    CONSTRAINT fk_appointment_doctor FOREIGN KEY (doctorId) REFERENCES doctors(doctorId)
        ON DELETE CASCADE
);