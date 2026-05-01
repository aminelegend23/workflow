export type UserRole = 'Doyen' | 'Chef1' | 'Chef2';

export interface UserProfile {
  uid: string;
  email: string;
  name: string;
  role: UserRole;
  departmentId: string | null;
  avatarUrl?: string;
  createdAt: string;
}

export type TaskStatus = 'delayed' | 'in_progress' | 'completed';

export interface Task {
  id: string;
  title: string;
  description: string;
  deadline: string;
  status: TaskStatus;
  assignedTo: string; // User UID
  createdBy: string; // Doyen UID
  departmentId: string;
  createdAt: string;
  updatedAt: string;
  attachments?: string[];
}

export type MessageContext = 'private' | 'executive_group' | 'task_linked';

export interface Message {
  id: string;
  text: string;
  senderId: string;
  receiverId?: string; // UID for private
  context: MessageContext;
  taskId?: string; // for task_linked
  attachmentUrl?: string;
  createdAt: string;
}

export interface Document {
  id: string;
  name: string;
  url: string;
  departmentId: string | null; // null for Faculty
  uploadedBy: string; // UID
  version: number;
  createdAt: string;
}

export interface AcademicEvent {
  id: string;
  title: string;
  description: string;
  start: string;
  end: string;
  type: 'academic' | 'deadline';
  assignedTo?: string; // UID if it's a specific task deadline
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  link: string;
  read: boolean;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  userId: string;
  action: string;
  targetId: string;
  timestamp: string;
  details?: string;
}
