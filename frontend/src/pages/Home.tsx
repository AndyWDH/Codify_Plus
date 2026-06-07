import { Card, Row, Col, Statistic } from 'antd';
import { 
  AppstoreOutlined, 
  RobotOutlined, 
  DatabaseOutlined, 
  ThunderboltOutlined 
} from '@ant-design/icons';

export const Home: React.FC = () => {
  const stats = [
    { 
      title: '工作流', 
      value: 12, 
      icon: <AppstoreOutlined />,
      color: '#1890ff'
    },
    { 
      title: '智能体', 
      value: 28, 
      icon: <RobotOutlined />,
      color: '#52c41a'
    },
    { 
      title: '知识库文档', 
      value: 156, 
      icon: <DatabaseOutlined />,
      color: '#722ed1'
    },
    { 
      title: '活跃任务', 
      value: 5, 
      icon: <ThunderboltOutlined />,
      color: '#fa8c16'
    },
  ];

  return (
    <div>
      <h1>欢迎使用 Codify Plus</h1>
      <p style={{ marginBottom: 24 }}>多优势融合智能体平台 - 融合 LangGraph、LlamaIndex、AutoGPT、CrewAI、AutoGen</p>
      
      <Row gutter={16}>
        {stats.map((stat, index) => (
          <Col span={6} key={index}>
            <Card>
              <Statistic
                title={stat.title}
                value={stat.value}
                prefix={stat.icon}
                valueStyle={{ color: stat.color }}
              />
            </Card>
          </Col>
        ))}
      </Row>

      <div style={{ marginTop: 24 }}>
        <Card title="快速操作">
          <p>从这里开始创建您的第一个工作流或智能体任务！</p>
        </Card>
      </div>
    </div>
  );
};