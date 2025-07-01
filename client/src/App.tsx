import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { MainLayout } from './components/layout/MainLayout';
import { ContentEditor } from './components/content/ContentEditor';
import { SettingsPage } from './components/settings/SettingsPage';
import { MyContentPage } from './components/content/MyContentPage';

function App() {
  return (
    <Router>
      <MainLayout>
        <Routes>
          <Route path="/" element={<ContentEditor />} />
          <Route path="/my-content" element={<MyContentPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Routes>
      </MainLayout>
    </Router>
  );
}

export default App; 