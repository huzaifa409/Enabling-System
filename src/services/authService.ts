import apiClient from '../api/apiClient';

interface LoginPayload {
  username: string;
  password: string;
}

interface LoginResponse {
  token: string;
}

export const loginUser = async (payload: LoginPayload): Promise<LoginResponse> => {
  const response = await apiClient.post('/login', payload);
  return response.data;
};