import { useState } from 'react';
import { PortalProvider } from './context/PortalContext';
import type { AppMode } from './types';
import { TopModeSelect } from './components/TopModeSelect';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { StudentWorkspace } from './components/student/StudentWorkspace';

function AppShell() {
  const [mode, setMode] = useState<AppMode>('top');

  if (mode === 'admin') {
    return <AdminDashboard onSwitchMode={setMode} />;
  }

  if (mode === 'student') {
    return <StudentWorkspace onSwitchMode={setMode} />;
  }

  return <TopModeSelect onSelectMode={setMode} />;
}

export function App() {
  return (
    <PortalProvider>
      <AppShell />
    </PortalProvider>
  );
}

export default App;
