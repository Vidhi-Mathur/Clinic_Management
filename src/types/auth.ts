import { RowDataPacket } from "mysql2";
export interface Jwt {
    id: string
    role: Role
}

export enum Role {
    Patient = 'PATIENT',
    Doctor = 'DOCTOR'
}

export interface User extends RowDataPacket {
    user_id: number;
    password: string;
    role: Role.Doctor | Role.Patient;
}

export enum Status {
    Accepted = 'ACCEPTED',
    Requested = 'REQUESTED',
    Rejected = 'REJECTED', 
    Completed = 'COMPLETED'
}

export type NotificationStatus = Exclude<Status, Status.Completed>