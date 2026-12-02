export type WorkspaceMode = 'college' | 'school' | 'office' | 'competitive';

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  avatarUrl?: string;
  institution?: string;
  semester?: string;
  workspaceMode?: WorkspaceMode;
  whatsappNumber?: string;
  whatsappAutoReminder?: boolean;
  voiceLang?: string;
  createdAt: string;
}

export interface AuthSession {
  token: string;
  user: UserProfile;
  expiresAt: number;
}
