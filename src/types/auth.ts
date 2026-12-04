export interface LoginResponse {
  id: string;
  name: string;
  email: string;
  token: string;
  refreshToken: string;
}

export interface UserResponse {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}
