export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  sketch?: string;
  tags: string[];
  notebook: string;
  createdAt: string;
  updatedAt: string;
  userId: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}
