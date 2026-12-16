import { useEffect, useState } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { fetchHealth, fetchSchema } from '@/lib/apiClient';
import CopilotPage from '@/pages/CopilotPage';
import SchemaBenchmarksPage from '@/pages/SchemaBenchmarksPage';

export default function App() {
  const [activeView, setActiveView] = useState('copilot');
  const [selectedDb, setSelectedDb] = useState('olist_demo');
  const [schemaInfo, setSchemaInfo] = useState(null);
  const [health, setHealth] = useState(null);

  useEffect(() => {
    fetchHealth()
      .then(setHealth)
      .catch(() => setHealth({ status: 'offline' }));
  }, []);

  useEffect(() => {
    fetchSchema(selectedDb)
      .then(setSchemaInfo)
      .catch(() => setSchemaInfo(null));
  }, [selectedDb]);

  return (
    <AppShell
      activeView={activeView}
      onSelectView={setActiveView}
      selectedDb={selectedDb}
      health={health}
    >
      {activeView === 'benchmarks' ? (
        <SchemaBenchmarksPage
          selectedDb={selectedDb}
          onSelectDb={setSelectedDb}
          schemaInfo={schemaInfo}
        />
      ) : (
        <CopilotPage
          selectedDb={selectedDb}
          onSelectDb={setSelectedDb}
          schemaInfo={schemaInfo}
          health={health}
        />
      )}
    </AppShell>
  );
}
