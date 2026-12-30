CREATE TABLE IF NOT EXISTS notes (
    noteId INT PRIMARY KEY AUTO_INCREMENT,
    appointmentId INT NOT NULL UNIQUE,
    doctorId INT NOT NULL,
    content TEXT NOT NULL,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (appointmentId) REFERENCES appointments(appointmentId),
    FOREIGN KEY (doctorId) REFERENCES doctors(doctorId)
);