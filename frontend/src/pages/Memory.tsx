import { useState } from 'react';
import { Card, Row, Col, Input, Button, Table, Select, message } from 'antd';
import { SearchOutlined, ReloadOutlined } from '@ant-design/icons';
import { memoryApi } from '../api/memory';
import type { Memory, MemoryType } from '../types/memory';

export const Memory: React.FC = () => {
  const [memories, setMemories] = useState<Memory[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [memoryType, setMemoryType] = useState<MemoryType | ''>('');

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    try {
      const result = await memoryApi.retrieve({
        threadId: 'test-thread',
        query: searchQuery,
        memoryType: memoryType || undefined,
      });
      setMemories(result);
    } catch (err) {
      message.error('检索失败');
    }
  };

  const handleConsolidate = async () => {
    try {
      await memoryApi.consolidate('test-thread');
      message.success('记忆整合完成');
    } catch (err) {
      message.error('整合失败');
    }
  };

  const memoryTypeOptions = [
    { value: '', label: '全部' },
    { value: 'short_term', label: '短期记忆' },
    { value: 'medium_term', label: '中期记忆' },
    { value: 'long_term', label: '长期记忆' },
  ];

  const columns = [
    { title: '内容', dataIndex: 'content', key: 'content', ellipsis: true },
    { 
      title: '类型', 
      dataIndex: 'memoryType', 
      key: 'memoryType',
      render: (type: string) => {
        const map: Record<string, string> = {
          short_term: '短期',
          medium_term: '中期',
          long_term: '长期',
        };
        return map[type] || type;
      },
    },
    { title: '重要性', dataIndex: 'importance', key: 'importance' },
    { title: '创建时间', dataIndex: 'createdAt', key: 'createdAt' },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24 }}>
        <h1>记忆系统</h1>
        <Button 
          icon={<ReloadOutlined />}
          onClick={handleConsolidate}
        >
          整合记忆
        </Button>
      </div>

      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={6}>
          <Card title="短期记忆" bordered={false}>
            <p style={{ fontSize: 24, fontWeight: 'bold' }}>128</p>
            <p style={{ color: '#888' }}>最近30分钟</p>
          </Card>
        </Col>
        <Col span={6}>
          <Card title="中期记忆" bordered={false}>
            <p style={{ fontSize: 24, fontWeight: 'bold' }}>512</p>
            <p style={{ color: '#888' }}>最近7天</p>
          </Card>
        </Col>
        <Col span={6}>
          <Card title="长期记忆" bordered={false}>
            <p style={{ fontSize: 24, fontWeight: 'bold' }}>10,240</p>
            <p style={{ color: '#888' }}>长期存储</p>
          </Card>
        </Col>
        <Col span={6}>
          <Card title="总记忆数" bordered={false}>
            <p style={{ fontSize: 24, fontWeight: 'bold' }}>10,880</p>
            <p style={{ color: '#888' }}>全部记忆</p>
          </Card>
        </Col>
      </Row>

      <Card title="记忆检索">
        <div style={{ display: 'flex', gap: 16, marginBottom: 24 }}>
          <Input.Search
            placeholder="输入关键词检索记忆"
            enterButton={<SearchOutlined />}
            size="large"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onSearch={handleSearch}
            style={{ width: 400 }}
          />
          <Select
            placeholder="选择记忆类型"
            style={{ width: 200 }}
            value={memoryType}
            onChange={(value) => setMemoryType(value as MemoryType)}
            options={memoryTypeOptions}
          />
        </div>

        <Table
          dataSource={memories}
          columns={columns}
          loading={false}
          rowKey="id"
        />
      </Card>
    </div>
  );
};