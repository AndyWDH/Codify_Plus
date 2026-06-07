import { Layout, Menu, Button, Avatar, Dropdown } from 'antd';
import { 
  MenuFoldOutlined, 
  MenuUnfoldOutlined, 
  UserOutlined, 
  SettingOutlined,
  LogoutOutlined
} from '@ant-design/icons';
import { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';

interface HeaderProps {
  collapsed: boolean;
  onToggle: () => void;
}

const { Header } = Layout;

export const AppHeader: React.FC<HeaderProps> = ({ collapsed, onToggle }) => {
  const [menuVisible, setMenuVisible] = useState(false);
  const { logout, user } = useAuth();

  const handleLogout = async () => {
    await logout();
    setMenuVisible(false);
    window.location.href = '/login';
  };

  const userMenu = (
    <Menu onClick={() => setMenuVisible(false)}>
      <Menu.Item key="profile">
        <UserOutlined /> 个人信息
      </Menu.Item>
      <Menu.Item key="settings">
        <SettingOutlined /> 设置
      </Menu.Item>
      <Menu.Divider />
      <Menu.Item key="logout" onClick={handleLogout}>
        <LogoutOutlined /> 退出登录
      </Menu.Item>
    </Menu>
  );

  return (
    <Header style={{ padding: 0 }}>
      <Button
        type="text"
        icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
        onClick={onToggle}
        style={{
          fontSize: '16px',
          width: 64,
          height: 64,
        }}
      />
      <div style={{ float: 'left', marginLeft: 20, fontSize: 20, fontWeight: 'bold', color: '#fff' }}>
        Codify Plus
      </div>
      <div style={{ float: 'right', marginRight: 20 }}>
        <Dropdown 
          overlay={userMenu} 
          trigger={['click']}
          visible={menuVisible}
          onVisibleChange={setMenuVisible}
        >
          <Button type="text" icon={<UserOutlined />}>
            <Avatar icon={<UserOutlined />} />
            <span style={{ marginLeft: 8 }}>{user?.username || '用户'}</span>
          </Button>
        </Dropdown>
      </div>
    </Header>
  );
};