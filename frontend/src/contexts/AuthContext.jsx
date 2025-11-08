import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(''); // Add error state to AuthContext

  // Debug: Log user state changes
  useEffect(() => {
    console.log("🔄 User state changed:", user);
    console.log("🔄 isAuthenticated:", !!user);
  }, [user]);

  const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:8000";

  // Check for existing token on app startup
  useEffect(() => {
    const checkExistingAuth = async () => {
      try {
        const token = localStorage.getItem('access_token');
        if (token) {
          const isValid = await fetchUserProfile(token);
          if (!isValid) {
            // Don't clear tokens immediately - they might be valid but network is down
          }
        } else {
        }
      } catch (error) {
        // Only clear tokens if there's a serious error
        if (error.name === 'TypeError' || error.message.includes('Failed to fetch')) {
        } else {
          localStorage.removeItem('access_token');
          localStorage.removeItem('refresh_token');
          setUser(null);
        }
      } finally {
        setLoading(false);
      }
    };

    // Add timeout fallback to prevent infinite loading
    const timeoutId = setTimeout(() => {
      setLoading(false);
    }, 3000); // Reduced timeout for faster loading

    checkExistingAuth();

    return () => clearTimeout(timeoutId);
  }, []);

  // Add a retry mechanism when network becomes available
  useEffect(() => {
    if (!loading && !user && localStorage.getItem('access_token')) {
      
      const retryAuth = async () => {
        const token = localStorage.getItem('access_token');
        if (token) {
          const isValid = await fetchUserProfile(token);
          if (isValid) {
          }
        }
      };

      // Retry after 2 seconds
      const retryTimeout = setTimeout(retryAuth, 2000);
      
      return () => clearTimeout(retryTimeout);
    }
  }, [loading, user]);

  const fetchUserProfile = async (token) => {
    try {
      const response = await fetch(`${API_BASE}/api/auth/profile/`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        setUser({ ...data.user, profile: data.profile });
        return true; // Indicate successful validation
      } else if (response.status === 401) {
        // Token is invalid, clear it
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        setUser(null);
        return false; // Indicate invalid token
      } else {
        // Other HTTP errors - don't clear tokens immediately
        return false; // Indicate error but don't clear tokens
      }
    } catch (error) {
      // Don't clear tokens on network errors - they might be temporary
      if (error.name === 'TypeError' || error.message.includes('Failed to fetch')) {
        return false; // Indicate network error but don't clear tokens
      }
      
      // Only clear tokens on serious errors
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      setUser(null);
      return false; // Indicate network error
    }
  };

  const login = async (credentials) => {
    console.log("🔐 Login attempt with credentials:", credentials);
    setLoading(true);
    setAuthError(''); // Clear any previous errors
    try {
      // Test backend connectivity first
      console.log("🌐 Testing backend connectivity to:", API_BASE);
      
      // Always send username and password fields
      const loginData = {
        username: credentials.username,
        password: credentials.password
      };
      
      console.log("📤 Sending login data to backend:", loginData);
      
      const response = await fetch(`${API_BASE}/api/auth/login/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(loginData),
      });

      // Parse the response data
      let data;
      try {
        data = await response.json();
        console.log("📡 Backend response:", { status: response.status, data });
      } catch (parseError) {
        console.error('Error parsing response JSON:', parseError);
        throw new Error('Erreur de communication avec le serveur');
      }
      
      if (response.ok) {
        console.log("✅ Login successful! Response data:", data);
        
        // Store tokens first
        localStorage.setItem('access_token', data.tokens.access);
        localStorage.setItem('refresh_token', data.tokens.refresh);
        
        console.log("✅ Tokens stored, setting user:", data.user);
        
        // Set user state - this will trigger the dashboard to render
        setUser(data.user);
        
        console.log("✅ User state set successfully, user is now:", data.user);
        console.log("✅ isAuthenticated should now be:", !!data.user);
        
        return data;
      } else {
        // Create a proper error object with status information
        const error = new Error();
        error.status = response.status;
        error.statusText = response.statusText;
        error.response = { data: data }; // Add response property for Login component
        
        // Set the error message
        if (data.error) {
          error.message = data.error;
        } else if (data.detail) {
          error.message = data.detail;
        } else if (data.message) {
          error.message = data.message;
        } else if (data.non_field_errors && data.non_field_errors.length > 0) {
          error.message = data.non_field_errors[0];
        } else if (data.username && Array.isArray(data.username)) {
          error.message = `Nom d'utilisateur: ${data.username[0]}`;
        } else if (data.password && Array.isArray(data.password)) {
          error.message = `Mot de passe: ${data.password[0]}`;
        } else if (data.email && Array.isArray(data.email)) {
          error.message = `E-mail: ${data.email[0]}`;
        } else {
          // Default error message based on status code
          switch (response.status) {
            case 400:
              error.message = 'Veuillez vérifier vos informations de connexion et réessayer.';
              break;
            case 401:
              error.message = 'Nom d\'utilisateur ou mot de passe incorrect. Veuillez vérifier vos informations et réessayer.';
              break;
            case 403:
              error.message = 'Accès refusé. Vérifiez vos permissions et contactez l\'administrateur.';
              break;
            case 404:
              error.message = 'Service d\'authentification non disponible. Veuillez réessayer plus tard.';
              break;
            case 500:
              error.message = 'Erreur du serveur. Veuillez réessayer dans quelques minutes.';
              break;
            default:
              error.message = 'Erreur de connexion. Veuillez vérifier votre connexion internet et réessayer.';
          }
        }
        
        // Set the error in AuthContext for display
        setAuthError(error.message);
        
        // Throw the error so it can be caught by the Login component
        throw error;
      }
    } catch (error) {
      // If it's a network error or fetch error, create a proper error object
      if (!error.status && error.name === 'TypeError') {
        // Check if it's a connection refused error (backend not running)
        if (error.message.includes('fetch') || error.message.includes('Failed to fetch')) {
          const networkError = new Error('Impossible de se connecter au serveur. Veuillez vérifier que le serveur backend est démarré et réessayer.');
          networkError.status = 0;
          networkError.response = { data: { error: 'Impossible de se connecter au serveur. Veuillez vérifier que le serveur backend est démarré et réessayer.' } };
          setAuthError(networkError.message);
          throw networkError;
        } else {
          const networkError = new Error('Erreur de connexion réseau. Veuillez vérifier votre connexion internet et réessayer.');
          networkError.status = 0;
          networkError.response = { data: { error: 'Erreur de connexion réseau. Veuillez vérifier votre connexion internet et réessayer.' } };
          setAuthError(networkError.message);
          throw networkError;
        }
      }
      
              console.log("AuthContext: Throwing error with message:", error.message);
        
        // Set other errors in AuthContext
        setAuthError(error.message || 'Une erreur inattendue s\'est produite. Veuillez réessayer.');
        
        // Re-throw the error so it can be caught by the Login component
        throw error;
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData) => {
    setLoading(true);
    setAuthError(''); // Clear any previous errors
    try {
      const response = await fetch(`${API_BASE}/api/auth/register/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      });

      const data = await response.json();

      if (response.ok) {
        // Clear any existing user data first
        setUser(null);
        
        // Store tokens
        localStorage.setItem('access_token', data.tokens.access);
        localStorage.setItem('refresh_token', data.tokens.refresh);
        
        // Set user with fresh data
        setUser(data.user);
        return data;
      } else {
        const error = new Error();
        error.status = response.status;
        error.response = { data: data }; // Add response property for consistency
        
        // Handle different types of errors
        if (data.error) {
          error.message = data.error;
        } else if (data.field_errors) {
          // Show first field error
          const firstError = Object.values(data.field_errors)[0];
          if (Array.isArray(firstError)) {
            error.message = firstError[0];
          } else {
            error.message = firstError;
          }
        } else if (data.username && Array.isArray(data.username)) {
          error.message = `Nom d'utilisateur: ${data.username[0]}`;
        } else if (data.email && Array.isArray(data.email)) {
          error.message = `E-mail: ${data.email[0]}`;
        } else if (data.password && Array.isArray(data.password)) {
          error.message = `Mot de passe: ${data.password[0]}`;
        } else {
          error.message = 'Erreur lors de l\'inscription. Veuillez vérifier vos informations et réessayer.';
        }
        
        throw error;
      }
    } catch (error) {
      // If it's a network error or fetch error, create a proper error object
      if (!error.status && error.name === 'TypeError') {
        const networkError = new Error('Erreur de réseau. Vérifiez votre connexion internet et réessayez.');
        networkError.status = 0;
        networkError.response = { data: { error: 'Erreur de réseau. Vérifiez votre connexion internet et réessayez.' } };
        throw networkError;
      }
      
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    setUser(null);
    setAuthError(''); // Clear any auth errors on logout
  };

  const clearError = () => {
    setAuthError('');
  };

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    clearError,
    authError,
    isAuthenticated: !!user,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};