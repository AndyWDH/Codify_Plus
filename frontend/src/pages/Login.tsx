import { useState } from 'react';
import { Form, Input, Button, Card, message } from 'antd';
import { UserOutlined, LockOutlined, MailOutlined } from '@ant-design/icons';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';

export const Login: React.FC = () => {
  const [isRegister, setIsRegister] = useState(false);
  const { login, register, isLoading, error } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (values: Record<string, string>) => {
    try {
      if (isRegister) {
        await register({
          username: values.username,
          password: values.password,
          email: values.email,
          fullName: values.fullName,
        });
        message.success('注册成功，请登录');
        setIsRegister(false);
      } else {
        await login({
          username: values.username,
          password: values.password,
        });
        navigate('/');
      }
    } catch (err) {
      message.error(error || '操作失败');
    }
  };

  return (
    <div style={{ 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
    }}>
      <Card style={{ width: 400, boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
        <h2 style={{ textAlign: 'center', marginBottom: 30 }}>
          {isRegister ? '注册' : '登录'} - Codify Plus
        </h2>
        <Form onFinish={handleSubmit}>
          <Form.Item
            name="username"
            rules={[{ required: true, message: '请输入用户名' }]}
          >
            <Input 
              prefix={<UserOutlined />} 
              placeholder="用户名" 
            />
          </Form.Item>
          
          {isRegister && (
            <Form.Item
              name="email"
              rules={[
                { required: true, message: '请输入邮箱' },
                { type: 'email', message: '请输入有效的邮箱' }
              ]}
            >
              <Input 
                prefix={<MailOutlined />} 
                placeholder="邮箱" 
              />
            </Form.Item>
          )}

          {isRegister && (
            <Form.Item name="fullName">
              <Input placeholder="全名（可选）" />
            </Form.Item>
          )}

          <Form.Item
            name="password"
            rules={[{ required: true, message: '请输入密码' }]}
          >
            <Input.Password 
              prefix={<LockOutlined />} 
              placeholder="密码" 
            />
          </Form.Item>

          <Form.Item>
            <Button 
              type="primary" 
              htmlType="submit" 
              loading={isLoading}
              style={{ width: '100%' }}
            >
              {isRegister ? '注册' : '登录'}
            </Button>
          </Form.Item>
        </Form>
        
        <p style={{ textAlign: 'center', marginTop: 16 }}>
          {isRegister ? '已有账号？' : '还没有账号？'}
          <Button 
            type="link" 
            onClick={() => setIsRegister(!isRegister)}
            style={{ padding: 0, marginLeft: 8 }}
          >
            {isRegister ? '立即登录' : '立即注册'}
          </Button>
        </p>
      </Card>
    </div>
  );
};