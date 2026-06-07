import { useDispatch, useSelector } from 'react-redux';
import type { RootState, AppDispatch } from '../store';
import { login, register, logout, clearError } from '../store/slices/authSlice';
import type { LoginRequest, RegisterRequest } from '../types/auth';

export const useAuth = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { user, isAuthenticated, isLoading, error } = useSelector((state: RootState) => state.auth);

  const handleLogin = async (credentials: LoginRequest) => {
    return await dispatch(login(credentials));
  };

  const handleRegister = async (data: RegisterRequest) => {
    return await dispatch(register(data));
  };

  const handleLogout = async () => {
    return await dispatch(logout());
  };

  const handleClearError = () => {
    dispatch(clearError());
  };

  return {
    user,
    isAuthenticated,
    isLoading,
    error,
    login: handleLogin,
    register: handleRegister,
    logout: handleLogout,
    clearError: handleClearError,
  };
};