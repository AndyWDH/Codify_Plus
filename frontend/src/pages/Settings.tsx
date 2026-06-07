import { Card, Form, Input, Select, Switch, Button, message } from 'antd';

export const Settings: React.FC = () => {
  const [form] = Form.useForm();

  const handleSave = () => {
    form.validateFields().then((values) => {
      console.log('保存设置:', values);
      message.success('设置保存成功');
    }).catch(() => {
      message.error('保存失败');
    });
  };

  return (
    <div>
      <h1>系统设置</h1>

      <Card title="LLM设置" style={{ marginBottom: 24 }}>
        <Form form={form} layout="vertical">
          <Form.Item
            name="openai_api_key"
            label="OpenAI API Key"
          >
            <Input.Password placeholder="sk-xxx" />
          </Form.Item>
          <Form.Item
            name="model"
            label="默认模型"
            initialValue="gpt-4"
          >
            <Select options={[
              { value: 'gpt-4', label: 'GPT-4' },
              { value: 'gpt-3.5-turbo', label: 'GPT-3.5 Turbo' },
            ]} />
          </Form.Item>
          <Form.Item
            name="temperature"
            label="温度参数"
            initialValue="0.7"
          >
            <Input type="number" step="0.1" min="0" max="1" />
          </Form.Item>
        </Form>
      </Card>

      <Card title="记忆设置" style={{ marginBottom: 24 }}>
        <Form form={form} layout="vertical">
          <Form.Item
            name="short_term_ttl"
            label="短期记忆有效期(秒)"
            initialValue="1800"
          >
            <Input type="number" />
          </Form.Item>
          <Form.Item
            name="medium_term_ttl"
            label="中期记忆有效期(秒)"
            initialValue="604800"
          >
            <Input type="number" />
          </Form.Item>
          <Form.Item
            name="auto_consolidate"
            label="自动整合"
            valuePropName="checked"
            initialValue={true}
          >
            <Switch />
          </Form.Item>
        </Form>
      </Card>

      <Card title="SSE设置">
        <Form form={form} layout="vertical">
          <Form.Item
            name="sse_enabled"
            label="启用SSE"
            valuePropName="checked"
            initialValue={true}
          >
            <Switch />
          </Form.Item>
          <Form.Item
            name="sse_timeout"
            label="SSE超时(秒)"
            initialValue="60"
          >
            <Input type="number" />
          </Form.Item>
        </Form>
      </Card>

      <div style={{ marginTop: 24, textAlign: 'right' }}>
        <Button type="primary" onClick={handleSave}>
          保存设置
        </Button>
      </div>
    </div>
  );
};