import { useState } from 'react';
import { Button, Table, Input, Card, message } from 'antd';
import { UploadOutlined, SearchOutlined } from '@ant-design/icons';
import { knowledgeApi } from '../api/knowledge';
import type { Document, RAGAnswer } from '../types/knowledge';

export const Knowledge: React.FC = () => {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [ragAnswer, setRagAnswer] = useState<RAGAnswer | null>(null);

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    try {
      const answer = await knowledgeApi.qa({ query: searchQuery });
      setRagAnswer(answer);
    } catch (err) {
      message.error('搜索失败');
    }
  };

  const handleUpload = () => {
    message.info('上传功能开发中');
  };

  const columns = [
    { title: '名称', dataIndex: 'name', key: 'name' },
    { title: '来源类型', dataIndex: 'sourceType', key: 'sourceType' },
    { title: '状态', dataIndex: 'status', key: 'status' },
    { title: '创建时间', dataIndex: 'createdAt', key: 'createdAt' },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24 }}>
        <h1>知识库管理</h1>
        <Button 
          type="primary" 
          icon={<UploadOutlined />}
          onClick={handleUpload}
        >
          上传文档
        </Button>
      </div>

      <Card title="RAG问答" style={{ marginBottom: 24 }}>
        <Input.Search
          placeholder="输入问题进行问答"
          enterButton={<SearchOutlined />}
          size="large"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onSearch={handleSearch}
          style={{ width: 600 }}
        />
        
        {ragAnswer && (
          <div style={{ marginTop: 24 }}>
            <h3>回答：</h3>
            <p>{ragAnswer.answer}</p>
            {ragAnswer.sources && ragAnswer.sources.length > 0 && (
              <div style={{ marginTop: 16 }}>
                <h4>引用来源：</h4>
                <ul>
                  {ragAnswer.sources.map((source, index) => (
                    <li key={index}>{source}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </Card>

      <Card title="文档列表">
        <Table
          dataSource={documents}
          columns={columns}
          loading={false}
          rowKey="id"
        />
      </Card>
    </div>
  );
};