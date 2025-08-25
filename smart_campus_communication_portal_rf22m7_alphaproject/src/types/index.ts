export type Role = 'student' | 'faculty' | 'mentor' | 'hod' | 'driver';

export interface User {
  id: string;
  email: string;
  role: Role;
  profile?: UserProfile; // Profile is optional to handle onboarding
}

export interface UserProfile {
  id:string;
  user_id: string;
  full_name: string;
  email: string;
  role: Role;
  avatar_url?: string;
  phone?: string;
  department?: string;
  year?: number;
  section?: string;
  employee_id?: string;
  vehicle_number?: string;
  route?: string;
  created_at: string;
  updated_at: string;
}

export interface Message {
  id: string;
  thread_id: string;
  sender_id: string;
  body: string;
  type: 'text' | 'voice' | 'file';
  audience: 'individual' | 'role' | 'course' | 'global';
  attachments?: string[];
  priority_label: 'urgent' | 'important' | 'normal';
  priority_score: number;
  created_at: string;
  sender?: UserProfile; // populated after fetch
  read_at?: string; // For unread count
}

export interface Thread {
  id: string;
  title?: string;
  kind: 'transport' | 'course' | 'general';
  course_id?: string;
  route_id?: string;
  created_by: string;
  participants: UserProfile[]; // populated after fetch
  lastMessage?: Message; // populated after fetch
}

export interface AttendanceRequest {
  id: string;
  student_id: string;
  course_id: string;
  date: string;
  reason: string;
  proofs?: string[];
  status: 'pending' | 'approved' | 'rejected';
  reviewer_id?: string;
  created_at: string;
  student?: UserProfile; // populated after fetch
  course?: Course; // populated after fetch
}

export interface Material {
  id: string;
  course_id: string;
  faculty_id: string;
  title: string;
  description?: string;
  file_url: string;
  file_type?: string;
  file_size?: number;
  created_at: string;
  uploader?: UserProfile; // populated after fetch
  course?: Course; // populated after fetch
}

export interface Course {
  id: string;
  code: string;
  name: string;
  dept: string;
  year_sem: number;
  hod_id: string;
}

export interface TransportRequest {
  id:string;
  student_id: string;
  route_id: string;
  message: string;
  status: 'open' | 'accepted' | 'done' | 'cancelled';
  created_at: string;
  student?: UserProfile; // populated after fetch
  driver?: UserProfile; // populated after fetch
}
