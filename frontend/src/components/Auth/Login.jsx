import React, { useState, useEffect } from "react";
import { Form, Input, Button, Alert, Switch } from "antd";
import { UserOutlined, LockOutlined, EyeInvisibleOutlined, EyeTwoTone, LoginOutlined } from "@ant-design/icons";
import { useAuth } from "../../contexts/AuthContext.jsx";
import "./Auth.css";

const { Password } = Input;

export default function Login({ onLogin, onRegister, isRegisterMode = false }) {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isRegister, setIsRegister] = useState(isRegisterMode);
  
  // Get auth error from context
  const { authError, clearError } = useAuth();

  // Debug: Log error state changes
  useEffect(() => {
    console.log("Error state changed:", error);
  }, [error]);

  // Display auth error from context
  useEffect(() => {
    if (authError) {
      setError(authError);
      // Auto-hide error message after 5 seconds
      setTimeout(() => {
        setError("");
        clearError();
      }, 5000);
    }
  }, [authError, clearError]);

  const handleSubmit = async (values) => {
    console.log("📝 Form submitted with values:", values);
    console.log("📝 Form values type:", typeof values);
    console.log("📝 Username field:", values.username);
    console.log("📝 Password field:", values.password);
    
    setLoading(true);
    setError("");
    clearError(); // Clear any previous auth errors
    
    try {
      if (isRegister) {
        // For registration, we need to handle password confirmation
        if (values.password !== values.password2) {
          setError("Les mots de passe ne correspondent pas");
          setLoading(false);
          return;
        }
        await onRegister(values);
      } else {
        console.log("🚀 Calling onLogin with:", values);
        await onLogin(values);
        // If login is successful, the user will be redirected to dashboard
        // No need to handle success here as AuthContext will update the user state
      }
    } catch (err) {
      console.log("Error caught:", err);
      console.log("Error response:", err.response);
      
      // Handle different types of errors
      let errorMessage = "Erreur inconnue";
      
      if (err.response && err.response.data) {
        console.log("Response data:", err.response.data);
        if (err.response.data.error) {
          errorMessage = err.response.data.error;
        } else if (err.response.data.detail) {
          errorMessage = err.response.data.detail;
        } else if (err.response.data.message) {
          errorMessage = err.response.data.message;
        } else if (err.response.data.non_field_errors && err.response.data.non_field_errors.length > 0) {
          errorMessage = err.response.data.non_field_errors[0];
        } else if (err.response.data.username && Array.isArray(err.response.data.username)) {
          errorMessage = `Nom d'utilisateur: ${err.response.data.username[0]}`;
        } else if (err.response.data.password && Array.isArray(err.response.data.password)) {
          errorMessage = `Nom d'utilisateur: ${err.response.data.username[0]}`;
        } else if (err.response.data.email && Array.isArray(err.response.data.email)) {
          errorMessage = `E-mail: ${err.response.data.email[0]}`;
        }
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      console.log("Setting error message to:", errorMessage);
      setError(errorMessage);
      
      // Auto-hide error message after 5 seconds
      setTimeout(() => {
        setError("");
      }, 5000);
      
    } finally {
      setLoading(false);
    }
  };

  const handleModeToggle = () => {
    form.resetFields();
    setError("");
    clearError();
    setIsRegister(!isRegister);
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-logo">              <img src="/bcm.png" alt="BCM Logo" style={{ height: 44, width: "auto", borderRadius: 8 }} />
</div>
          <div className="auth-brand-text">
            <div className="auth-brand-arabic">البنك المركزي الموريتاني</div>
            <div className="auth-brand-latin">BANQUE CENTRALE DE MAURITANIE</div>
          </div>
          <h1 className="auth-title">
            {isRegister ? "Créer un compte" : "Connexion"}
          </h1>
          <p className="auth-subtitle">
            {isRegister 
              ? "Rejoignez notre plateforme de gestion d'entreprise" 
              : "Accédez à votre tableau de bord BCM"
            }
          </p>
        </div>

        <Form
          form={form}
          name="auth-form"
          className="auth-form"
          onFinish={handleSubmit}
          onFinishFailed={(errorInfo) => {
            console.log('Form validation failed:', errorInfo);
          }}
          layout="vertical"
        >
          {error && (
            <Alert
              message="Erreur de connexion"
              description={error}
              type="error"
              showIcon
              closable
              onClose={() => {
                setError("");
                clearError();
              }}
              style={{ 
                marginBottom: 24, 
                borderRadius: 12,
                border: '2px solid #ff4d4f',
                backgroundColor: '#fff2f0',
                fontSize: '14px'
              }}
              banner
            />
          )}

          <div className="form-group">
            <label className="form-label required">
              {isRegister ? "Nom d'utilisateur" : "Nom d'utilisateur ou E-mail"}
            </label>
            <Form.Item
              name="username"
              rules={[
                { required: true, message: 'Ce champ est requis' }
              ]}
            >
              <Input
                prefix={<UserOutlined className="input-icon" />}
                placeholder={isRegister ? "Nom d'utilisateur" : "Nom d'utilisateur ou e-mail"}
                className="form-input"
                size="large"
              />
            </Form.Item>
          </div>

          {isRegister && (
            <>
              <div className="form-group">
                <label className="form-label required">
                  Prénom
                </label>
                <Form.Item
                  name="first_name"
                  rules={[
                    { required: true, message: 'Ce champ est requis' }
                  ]}
                >
                  <Input
                    prefix={<UserOutlined className="input-icon" />}
                    placeholder="Votre prénom"
                    className="form-input"
                    size="large"
                  />
                </Form.Item>
              </div>

              <div className="form-group">
                <label className="form-label required">
                  Nom de famille
                </label>
                <Form.Item
                  name="last_name"
                  rules={[
                    { required: true, message: 'Ce champ est requis' }
                  ]}
                >
                  <Input
                    prefix={<UserOutlined className="input-icon" />}
                    placeholder="Votre nom de famille"
                    className="form-input"
                    size="large"
                  />
                </Form.Item>
              </div>

              <div className="form-group">
                <label className="form-label required">
                  Adresse e-mail
                </label>
                <Form.Item
                  name="email"
                  rules={[
                    { required: true, message: 'Ce champ est requis' },
                    { type: 'email', message: 'Format d\'email invalide' }
                  ]}
                >
                  <Input
                    prefix={<UserOutlined className="input-icon" />}
                    placeholder="votre@email.com"
                    className="form-input"
                    size="large"
                  />
                </Form.Item>
              </div>
            </>
          )}

          <div className="form-group">
            <label className="form-label required">
              Mot de passe
            </label>
            <Form.Item
              name="password"
              rules={[
                { required: true, message: 'Ce champ est requis' }
              ]}
            >
              <Password
                prefix={<LockOutlined className="input-icon" />}
                placeholder="Mot de passe"
                className="form-input"
                size="large"
                iconRender={(visible) => (
                  visible ? <EyeTwoTone /> : <EyeInvisibleOutlined />
                )}
              />
            </Form.Item>
          </div>

          {isRegister && (
            <div className="form-group">
              <label className="form-label required">
                Confirmer le mot de passe
              </label>
              <Form.Item
                name="password2"
                rules={[
                  { required: true, message: 'Ce champ est requis' },
                  ({ getFieldValue }) => ({
                    validator(_, value) {
                      if (!value || getFieldValue('password') === value) {
                        return Promise.resolve();
                      }
                      return Promise.reject(new Error('Les mots de passe ne correspondent pas'));
                    },
                  }),
                ]}
              >
                <Password
                  prefix={<LockOutlined className="input-icon" />}
                  placeholder="Confirmer le mot de passe"
                  className="form-input"
                  size="large"
                  iconRender={(visible) => (
                    visible ? <EyeTwoTone /> : <EyeInvisibleOutlined />
                  )}
                />
              </Form.Item>
            </div>
          )}

          <Button
            type="primary"
            htmlType="submit"
            className="auth-button"
            loading={loading}
            size="large"
            icon={<LoginOutlined />}
          >
            {isRegister ? "Créer le compte" : "Se connecter"}
          </Button>
        </Form>

        <div className="auth-footer">
          <p className="auth-footer-text">
            {isRegister 
              ? "Vous avez déjà un compte ?" 
              : "Vous n'avez pas de compte ?"
            }
          </p>
          <button
            type="button"
            className="auth-footer-link"
            onClick={handleModeToggle}
          >
            {isRegister 
              ? "Se connecter" 
              : "Créer un compte"
            }
          </button>
        </div>
      </div>
    </div>
  );
}