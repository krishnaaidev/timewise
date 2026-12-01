export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  avatarUrl?: string;
  institution?: string;
  semester?: string;
  createdAt: string;
}

export interface AuthSession {
  token: string;
  user: UserProfile;
  expiresAt: number;
}
