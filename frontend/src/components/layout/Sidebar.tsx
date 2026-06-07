import { Layout, Menu } from 'antd';
import { 
  HomeOutlined, 
  AppstoreOutlined, 
  RobotOutlined, 
  DatabaseOutlined, 
  ExperimentOutlined,
  SettingOutlined
} from '@ant-design/icons';
import { useLocation, useNavigate } from 'react-router-dom';

const { Sider } = Layout;

const menuItems = [
  { key: '/', label: '首页', icon: <HomeOutlined /> },
  { key: '/workflows', label: '工作流', icon: <AppstoreOutlined /> },
  { key: '/agents', label: '智能体', icon: <RobotOutlined /> },
  { key: '/knowledge', label: '知识库', icon: <DatabaseOutlined /> },
  { key: '/memory', label: '记忆系统', icon: <ExperimentOutlined /> },
  { key: '/settings', label: '设置', icon: <SettingOutlined /> },
];

export const AppSidebar: React.FC<{ collapsed: boolean }> = ({ collapsed }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const selectedKey = location.pathname;

  const handleMenuClick = ({ key }: { key: string }) => {
    navigate(key);
  };

  return (
    <Sider trigger={null} collapsible collapsed={collapsed}>
      <Menu
        mode="inline"
        selectedKeys={[selectedKey]}
        onClick={handleMenuClick}
        style={{ height: '100%', borderRight: 0 }}
        items={menuItems}
      />
    </Sider>
  );
};