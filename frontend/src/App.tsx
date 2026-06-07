import { Provider } from 'react-redux';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';

import { store } from './store';
import { MainLayout } from './components/layout/MainLayout';
import { Login } from './pages/Login';
import { Home } from './pages/Home';
import { Workflows } from './pages/Workflows';
import { Agents } from './pages/Agents';
import { Knowledge } from './pages/Knowledge';
import { Memory } from './pages/Memory';
import { Settings } from './pages/Settings';
import { NotFound } from './pages/NotFound';
import './styles/global.css';

const App: React.FC = () => {
  return (
    <Provider store={store}>
      <ConfigProvider locale={zhCN}>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="*" element={
              <MainLayout>
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/workflows" element={<Workflows />} />
                  <Route path="/agents" element={<Agents />} />
                  <Route path="/knowledge" element={<Knowledge />} />
                  <Route path="/memory" element={<Memory />} />
                  <Route path="/settings" element={<Settings />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </MainLayout>
            } />
          </Routes>
        </BrowserRouter>
      </ConfigProvider>
    </Provider>
  );
};

export default App;