import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Button, Table, message, Modal, Form, Input } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, PlayCircleOutlined } from '@ant-design/icons';
import type { RootState, AppDispatch } from '../store';
import { fetchWorkflows, deleteWorkflow, createWorkflow } from '../store/slices/workflowSlice';
import type { WorkflowCreateRequest } from '../types/workflow';

export const Workflows: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { workflows, isLoading } = useSelector((state: RootState) => state.workflow);
  const [isModalVisible, setIsModalVisible] = React.useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    dispatch(fetchWorkflows());
  }, [dispatch]);

  const handleCreate = async (values: Record<string, string>) => {
    try {
      const data: WorkflowCreateRequest = {
        name: values.name,
        description: values.description,
        nodes: [],
        edges: [],
        entryPoint: '',
      };
      await dispatch(createWorkflow(data));
      setIsModalVisible(false);
      form.resetFields();
      message.success('工作流创建成功');
    } catch (err) {
      message.error('创建失败');
    }
  };

  const handleDelete = async (id: string) => {
    Modal.confirm({
      title: '确认删除',
      content: '确定要删除这个工作流吗？',
      onOk: async () => {
        try {
          await dispatch(deleteWorkflow(id));
          message.success('删除成功');
        } catch (err) {
          message.error('删除失败');
        }
      },
    });
  };

  const columns = [
    { title: '名称', dataIndex: 'name', key: 'name' },
    { title: '描述', dataIndex: 'description', key: 'description' },
    { title: '创建时间', dataIndex: 'createdAt', key: 'createdAt' },
    { 
      title: '操作', 
      key: 'actions',
      render: (_, record: { id: string }) => (
        <div>
          <Button icon={<PlayCircleOutlined />} size="small" style={{ marginRight: 8 }}>
            执行
          </Button>
          <Button icon={<EditOutlined />} size="small" style={{ marginRight: 8 }}>
            编辑
          </Button>
          <Button 
            icon={<DeleteOutlined />} 
            size="small" 
            danger 
            onClick={() => handleDelete(record.id)}
          >
            删除
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24 }}>
        <h1>工作流管理</h1>
        <Button 
          type="primary" 
          icon={<PlusOutlined />}
          onClick={() => setIsModalVisible(true)}
        >
          创建工作流
        </Button>
      </div>

      <Table
        dataSource={workflows}
        columns={columns}
        loading={isLoading}
        rowKey="id"
      />

      <Modal
        title="创建工作流"
        visible={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        footer={null}
      >
        <Form form={form} onFinish={handleCreate}>
          <Form.Item
            name="name"
            rules={[{ required: true, message: '请输入工作流名称' }]}
          >
            <Input placeholder="工作流名称" />
          </Form.Item>
          <Form.Item name="description">
            <Input.TextArea placeholder="工作流描述" />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit">创建</Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};