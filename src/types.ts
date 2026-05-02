export type UserRole = 'patient' | 'doctor';

export interface UserProfile {
  id: string;
  role: UserRole;
  name: string;
  email: string;
  age?: string;
  gender?: string;
  bloodGroup?: string;
  address?: string;
  degree?: string;
  sharingEnabled?: boolean;
}

export type RecordType = 'prescription' | 'report';

export interface MedicalRecord {
  id: string;
  patientId: string;
  fileURL: string;
  fileName: string;
  type: RecordType;
  createdAt: any; // Firestore Timestamp
}
