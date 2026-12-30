import { RowDataPacket } from "mysql2";
import pool from "../config/db";
import transporter from "../config/mailer";
import { NotificationStatus, Status } from "../types/auth";
import { AppError } from "../error";

export const sendAppointmentNotification = async(appointmentId: number, type: NotificationStatus) => {
    try {
        //Fetch details
        const [rows] = await pool.execute<RowDataPacket[]>(
            `SELECT
            a.appointmentId,
            a.appointmentDate,
            a.reason,
            patient.name AS patientName,
            patient.email AS patientEmail,
            doctor.name AS doctorName,
            doctor.email AS doctorEmail
            FROM appointments a
            JOIN users patient ON a.patientId = patient.userId
            JOIN users doctor ON a.doctorId = doctor.userId
            WHERE a.appointmentId = ?`,
        [appointmentId]);

        if(rows.length === 0){
            throw new Error("Appointment not found for email notification");
        }

        const appointment = rows[0];

        let to: string;
        let subject: string;
        let text: string;

        if(type === Status.Requested){
            to = appointment.doctorEmail;
            subject = "New Appointment Request";
            text = `
                Hello Dr. ${appointment.doctorName},

                You have received a new appointment request.

                Patient: ${appointment.patientName}
                Date: ${appointment.appointmentDate}
                Reason: ${appointment.reason}

                Please log in to your account to review the request.
            `;
        }
        else if(type === Status.Accepted){
            to = appointment.patientEmail;
            subject = "Appointment Accepted";
            text = `
                Hello ${appointment.patientName},
                        
                Your appointment with Dr. ${appointment.doctorName}
                scheduled for ${appointment.appointmentDate} has been accepted.
                        
                Please log in to your account for further details.
            `;
        }
        else {
            to = appointment.patientEmail;
            subject = "Appointment Rejected";
            text = `
                Hello ${appointment.patientName},

                Unfortunately, your appointment request with Dr. ${appointment.doctorName}
                scheduled for ${appointment.appointmentDate} has been rejected.

                You may request another appointment.
            `;
        }
        await transporter.sendMail({
            from: process.env.EMAIL_FROM,
            to,
            subject,
            text
        });
    }
    catch(err: unknown){
        console.error("Failed to send appointment notification:", err);
    }
};