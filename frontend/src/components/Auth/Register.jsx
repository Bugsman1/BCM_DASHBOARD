import React, { useState } from 'react';
import { Form, Input, Button, Card, Typography, Alert, Select } from 'antd';
import { 
  UserOutlined, 
  LockOutlined, 
  MailOutlined, 
  UserAddOutlined,
  PhoneOutlined,
  BankOutlined
} from '@ant-design/icons';
import './Auth.css';

const { Title, Text } = Typography;
const { Option } = Select;

const Register = ({ onRegister, onSwitchToLogin, loading }) => {
  const [form] = Form.useForm();
  const [error, setError] = useState('');

    const handleSubmit = async (values) => {
    setError('');
    console.log('📝 Form values being submitted:', values);
    console.log('📝 Form field names:', Object.keys(values));
    
    try {
      await onRegister(values);
    } catch (err) {
      console.log('Registration error:', err);
      
      let errorMessage = 'Une erreur est survenue lors de l\'inscription';
      
      if (err.response && err.response.data) {
        const data = err.response.data;
        console.log('Backend response data:', data);
        if (data.error) {
          errorMessage = data.error;
        } else if (data.field_errors) {
          console.log('Field errors:', data.field_errors);
          // Show first field error
          const firstError = Object.values(data.field_errors)[0];
          if (Array.isArray(firstError)) {
            errorMessage = firstError[0];
          } else {
            errorMessage = firstError;
          }
        }
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
    }
  };

  return (
    <div className="auth-container">
      <Card className="auth-card" bordered={false}>
        <div className="auth-header">
          <img src="/bcm.png" alt="BCM" className="auth-logo" />
          <Title level={2} className="auth-title">
            Créer un compte
          </Title>
          <Text type="secondary" className="auth-subtitle">
            Rejoignez l'équipe BCM
          </Text>
        </div>

        {error && (
          <Alert
            message="Erreur d'inscription"
            description={error}
            type="error"
            showIcon
            closable
            onClose={() => setError('')}
            style={{ marginBottom: 24 }}
          />
        )}

        <Form
          form={form}
          name="register"
          onFinish={handleSubmit}
          autoComplete="off"
          layout="vertical"
          size="large"
        >
          <Form.Item
            name="username"
            label="Nom d'utilisateur"
            rules={[
              {
                required: true,
                message: 'Veuillez saisir un nom d\'utilisateur',
              },
              {
                min: 3,
                message: 'Le nom d\'utilisateur doit contenir au moins 3 caractères',
              },
            ]}
          >
            <Input
              prefix={<UserOutlined />}
              placeholder="Nom d'utilisateur"
            />
          </Form.Item>

          <Form.Item
            name="email"
            label="Adresse e-mail"
            rules={[
              {
                required: true,
                message: 'Veuillez saisir votre adresse e-mail',
              },
              {
                type: 'email',
                message: 'Veuillez saisir une adresse e-mail valide',
              },
            ]}
          >
            <Input
              prefix={<MailOutlined />}
              placeholder="exemple@bcm.com"
            />
          </Form.Item>

          <Form.Item
            name="first_name"
            label="Prénom"
            rules={[
              {
                required: true,
                message: 'Veuillez saisir votre prénom',
              },
            ]}
          >
            <Input placeholder="Prénom" />
          </Form.Item>

          <Form.Item
            name="last_name"
            label="Nom de famille"
            rules={[
              {
                required: true,
                message: 'Veuillez saisir votre nom de famille',
              },
            ]}
          >
            <Input placeholder="Nom de famille" />
          </Form.Item>

          <Form.Item
            name="phone"
            label="Téléphone"
            rules={[
              {
                required: true,
                message: 'Veuillez saisir votre numéro de téléphone',
              },
            ]}
          >
            <Input
              prefix={<PhoneOutlined />}
              placeholder="+222 XX XX XX XX"
            />
          </Form.Item>

          <Form.Item
            name="department"
            label="Département"
            rules={[
              {
                required: true,
                message: 'Veuillez sélectionner votre département',
              },
            ]}
          >
            <Select
              placeholder="Sélectionnez votre département"
              prefix={<BankOutlined />}
            >
              <Option value="IT">Information Technology</Option>
              <Option value="FINANCE">Finance</Option>
              <Option value="OPERATIONS">Operations</Option>
              <Option value="SALES">Sales</Option>
              <Option value="MARKETING">Marketing</Option>
              <Option value="HR">Human Resources</Option>
              <Option value="OTHER">Other</Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="password"
            label="Mot de passe"
            rules={[
              {
                required: true,
                message: 'Veuillez saisir un mot de passe',
              },
              {
                min: 8,
                message: 'Le mot de passe doit contenir au moins 8 caractères',
              },
            ]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="Mot de passe"
            />
          </Form.Item>

          <Form.Item
            name="password2"
            label="Confirmer le mot de passe"
            dependencies={['password']}
            rules={[
              {
                required: true,
                message: 'Veuillez confirmer votre mot de passe',
              },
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
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="Confirmer le mot de passe"
            />
          </Form.Item>

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              icon={<UserAddOutlined />}
              loading={loading}
              block
              size="large"
              className="auth-button"
            >
              Créer le compte
            </Button>
          </Form.Item>
        </Form>

        <div className="auth-footer">
          <Text type="secondary">
            Déjà un compte ?{' '}
            <Button
              type="link"
              onClick={onSwitchToLogin}
              style={{ padding: 0, height: 'auto' }}
            >
              Se connecter
            </Button>
          </Text>
        </div>
      </Card>
    </div>
  );
};

export default Register; 