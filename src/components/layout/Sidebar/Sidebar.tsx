

import { useState } from 'react';
import { useAtom } from 'jotai';
import { sidebarMinimizedAtom } from '../../sidebarState';
import QuickSearch, { type SearchItem } from '../../QuickSearch';

// Sample search items for demonstration
const sampleSearchItems: SearchItem[] = [
  { id: 'dashboard', label: 'Dashboard', description: 'View your main dashboard' },
  { id: 'analytics', label: 'Analytics', description: 'Check analytics and metrics' },
  { id: 'settings', label: 'Settings', description: 'Configure application settings' },
  { id: 'profile', label: 'Profile', description: 'Manage your profile' },
  { id: 'reports', label: 'Reports', description: 'Generate and view reports' },
  { id: 'users', label: 'Users', description: 'Manage user accounts' },
];

export const Sidebar = () => {
  const [minimized, setMinimized] = useAtom(sidebarMinimizedAtom);
  const [selectedItem, setSelectedItem] = useState<SearchItem | null>(null);

  const handleSearchItemSelect = (id: string) => {
    const item = sampleSearchItems.find(i => i.id === id);
    if (item) {
      setSelectedItem(item);
    }
  };

  const closeOverlay = () => {
    setSelectedItem(null);
  };

  return (
    <aside
      style={{
        width: minimized ? 50 : 250,
        transition: 'width 0.2s',
        background: '#f4f4f4',
        height: '100vh',
        overflow: 'hidden',
        borderRight: '1px solid #ddd',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'stretch',
      }}
    >
      <button
        style={{
          width: '100%',
          height: 40,
          border: 'none',
          background: '#e0e0e0',
          cursor: 'pointer',
        }}
        onClick={() => setMinimized((m) => !m)}
        aria-label={minimized ? 'Expand sidebar' : 'Minimize sidebar'}
      >
        {minimized ? '▶' : '◀'}

      {/* Overlay for selected item */}
      {selectedItem && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 10001,
          }}
          onClick={closeOverlay}
        >
          <div
            style={{
              background: '#fff',
              padding: '32px',
              borderRadius: '12px',
              maxWidth: '500px',
              width: '90%',
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2 style={{ margin: '0 0 16px 0', color: '#213547', fontSize: '24px' }}>
              {selectedItem.label}
            </h2>
            {selectedItem.description && (
              <p style={{ margin: '0 0 24px 0', color: '#666', fontSize: '16px' }}>
                {selectedItem.description}
              </p>
            )}
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button
                onClick={closeOverlay}
                style={{
                  padding: '8px 16px',
                  background: '#646cff',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: '500',
                }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
      </button>
      <div style={{ flex: 1, padding: minimized ? 4 : 16 }}>
        <QuickSearch 
          items={sampleSearchItems}
          onItemSelect={handleSearchItemSelect}
          placeholder="Search..."
        />
      </div>
    </aside>
  );
}