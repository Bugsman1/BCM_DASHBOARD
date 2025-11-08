import React, { useState } from 'react';
import Login from './Login';
import Register from './Register';
import { useAuth } from '../../contexts/AuthContext';

const AuthApp = () => {
  const [isLogin, setIsLogin] = useState(true);
  const { login, register, authLoading } = useAuth();

  const handleLogin = async (credentials) => {
    await login(credentials);
  };

  const handleRegister = async (userData) => {
    await register(userData);
  };

  const switchToRegister = () => {
    setIsLogin(false);
  };

  const switchToLogin = () => {
    setIsLogin(true);
  };

  return (
    <>
      {isLogin ? (
        <Login
          onLogin={handleLogin}
          onSwitchToRegister={switchToRegister}
          loading={authLoading}
        />
      ) : (
        <Register
          onRegister={handleRegister}
          onSwitchToLogin={switchToLogin}
          loading={authLoading}
        />
      )}
    </>
  );
};

export default AuthApp; 