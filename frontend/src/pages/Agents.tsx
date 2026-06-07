import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Button, Table, Tabs, message, Modal, Form, Input, Select } from 'antd';
import { PlusOutlined, PlayCircleOutlined } from '@ant-design/icons';
import type { RootState, AppDispatch } from '../store';
import { fetchRoles, fetchTasks, createRole, executeTask } from '../store/slices/agentSlice';
import type { AgentRoleCreateRequest } from '../types/agent';

const { TabPane } = Tabs;

export const Agents: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { roles, tasks, isLoading } = useSelector((state: RootState) => state.agent);
  const [activeTab, setActiveTab] = useState('roles');
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    dispatch(fetchRoles());
    dispatch(fetchTasks());
  }, [dispatch]);

  const handleCreateRole = async (values: Record<string, string | boolean | string[]>) => {
    try {
      const data: AgentRoleCreateRequest = {
        name: values.name as string,
        goal: values.goal as string,
        backstory: values.backstory as string,
        allowDelegation: values.allowDelegation as boolean,
        tools: values.tools as string[],
      };
      await dispatch(createRole(data));
      setIsModalVisible(false);
      form.resetFields();
      message.success('角色创建成功');
    } catch (err) {
      message.error('创建失败');
    }
  };

  const handleExecuteTask = async (id: string) => {
    try {
      await dispatch(executeTask(id));
      message.success('任务已启动');
    } catch (err) {
      message.error('启动失败');
    }
  };

  const roleColumns = [
    { title: '名称', dataIndex: 'name', key: 'name' },
    { title: '目标', dataIndex: 'goal', key: 'goal' },
    { title: '工具数', dataIndex: 'tools', key: 'tools', render: (tools: string[]) => tools.length },
    { title: '创建时间', dataIndex: 'createdAt', key: 'createdAt' },
  ];

  const taskColumns = [
    { title: '名称', dataIndex: 'name', key: 'name' },
    { title: '描述', dataIndex: 'description', key: 'description' },
    { title: '模式', dataIndex: 'mode', key: 'mode' },
    { title: '状态', dataIndex: 'status', key: 'status' },
    { title: '创建时间', dataIndex: 'createdAt', key: 'createdAt' },
    {
      title: '操作',
      key: 'actions',
      render: (_, record: { id: string; status: string }) => (
        <Button 
          icon={<PlayCircleOutlined />} 
          size="small"
          disabled={record.status === 'running'}
          onClick={() => handleExecuteTask(record.id)}
        >
          {record.status === 'running' ? '运行中' : '执行'}
        </Button>
      ),
    },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24 }}>
        <h1>智能体管理</h1>
        {activeTab === 'roles' && (
          <Button 
            type="primary" 
            icon={<PlusOutlined />}
            onClick={() => setIsModalVisible(true)}
          >
            创建角色
          </Button>
        )}
      </div>

      <Tabs activeKey={activeTab} onChange={setActiveTab}>
        <TabPane tab="角色管理" key="roles">
          <Table
            dataSource={roles}
            columns={roleColumns}
            loading={isLoading}
            rowKey="id"
          />
        </TabPane>
        <TabPane tab="任务管理" key="tasks">
          <Table
            dataSource={tasks}
            columns={taskColumns}
            loading={isLoading}
            rowKey="id"
          />
        </TabPane>
      </Tabs>

      <Modal
        title="创建角色"
        visible={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        footer={null}
      >
        <Form form={form} onFinish={handleCreateRole}>
          <Form.Item
            name="name"
            rules={[{ required: true, message: '请输入角色名称' }]}
          >
            <Input placeholder="角色名称" />
          </Form.Item>
          <Form.Item
            name="goal"
            rules={[{ required: true, message: '请输入角色目标' }]}
          >
            <Input.TextArea placeholder="角色目标" />
          </Form.Item>
          <Form.Item name="backstory">
            <Input.TextArea placeholder="背景故事" />
          </Form.Item>
          <Form.Item name="allowDelegation" initialValue={true}>
            <Select options={[
              { value: true, label: '允许委托' },
              { value: false, label: '不允许委托' },
            ]} />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit">创建</Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};