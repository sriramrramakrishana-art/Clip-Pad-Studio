import React from 'react';
import {
  Home, PlusSquare, Sparkles, Layers, Image as ImageIcon, Video,
  Camera, Megaphone, ShoppingBag, Wrench, FolderOpen, PanelLeftClose,
  PanelLeftOpen, Flame
} from 'lucide-react';

const NAV_GROUPS = [
  {
    items: [
      { id: 'home', label: 'Home', icon: Home },
      { id: 'create', label: 'Create', icon: PlusSquare },
      { id: 'agent', label: 'Agent', icon: Sparkles, badge: 'HOT' },
    ],
  },
  {
    title: 'CREATION TOOLS',
    items: [
      { id: 'ai-image', label: 'Image', icon: ImageIcon },
      { id: 'ai-video', label: 'Video', icon: Video },
    ],
  },
  {
    title: 'STUDIO',
    items: [
      { id: 'photo-studio', label: 'Photo Studio', icon: Camera },
      { id: 'marketing-studio', label: 'Marketing Studio', icon: Megaphone, badge: 'NEW' },
      { id: 'ecommerce-studio', label: 'Ecommerce Studio', icon: ShoppingBag },
      { id: 'tools', label: 'Tools', icon: Wrench },
    ],
  },
  {
    title: 'LIBRARY',
    items: [
      { id: 'assets', label: 'Assets', icon: FolderOpen },
    ],
  },
];

export default function Sidebar({ activeView, onSelectView, collapsed, onToggleCollapse, mobileOpen, onCloseMobile }) {
  return (
    <>
      {mobileOpen && (
        <div
          onClick={onCloseMobile}
          style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.25)',
            zIndex: 40, backdropFilter: 'blur(2px)',
          }}
        />
      )}
      <aside
        style={{
          width: collapsed ? 68 : 212,
          background: '#ffffff',
          borderRight: '1px solid var(--border-panel)',
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          transition: 'width 0.2s ease',
          flexShrink: 0,
          zIndex: 50,
          ...(mobileOpen ? { position: 'fixed', left: 0, top: 0, bottom: 0 } : {}),
        }}
      >
        <div style={{
          height: 58,
          display: 'flex',
          alignItems: 'center',
          justifyContent: collapsed ? 'center' : 'space-between',
          padding: collapsed ? '0 12px' : '0 16px',
          borderBottom: '1px solid #f3f6f6',
        }}>
          {!collapsed && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }} onClick={() => onSelectView('batch-studio')}>
              <img src="./logo.jpg" alt="Clip Pad Studio" style={{ width: 36, height: 36, borderRadius: 10, objectFit: 'contain', background: '#ffffff', padding: 2, border: '1px solid var(--border-panel)' }} />
              <span style={{ fontWeight: 700, fontSize: 15.5, color: '#153642', letterSpacing: '-0.02em' }}>
                Clip Pad Studio
              </span>
            </div>
          )}
          <button
            onClick={onToggleCollapse}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            style={{
              background: 'transparent', border: 'none', cursor: 'pointer',
              color: '#6b7280', padding: 4, borderRadius: 6, display: 'flex',
            }}
          >
            {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
          </button>
        </div>

        <nav style={{ flex: 1, overflowY: 'auto', padding: '12px 10px', display: 'flex', flexDirection: 'column', gap: 16 }}>
          {NAV_GROUPS.map((group, gi) => (
            <div key={gi} style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {group.title && !collapsed && (
                <div style={{
                  fontSize: 10, fontWeight: 700, color: '#9ca3af',
                  letterSpacing: '0.06em', padding: '4px 10px 6px',
                }}>
                  {group.title}
                </div>
              )}
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeView === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      onSelectView(item.id);
                      if (mobileOpen) onCloseMobile();
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: collapsed ? 'center' : 'space-between',
                      padding: collapsed ? '10px' : '9px 10px',
                      borderRadius: 10,
                      border: 'none',
                      cursor: 'pointer',
                      background: isActive ? 'var(--mint-pill)' : 'transparent',
                      color: isActive ? '#0abab5' : 'var(--text-nav)',
                      fontWeight: isActive ? 600 : 500,
                      fontSize: 13.5,
                      transition: 'all 0.15s ease',
                    }}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <Icon size={17} strokeWidth={isActive ? 2.2 : 1.8} />
                      {!collapsed && <span>{item.label}</span>}
                    </span>
                    {!collapsed && item.badge === 'HOT' && (
                      <span className="badge-hot"><Flame size={10} /> HOT</span>
                    )}
                    {!collapsed && item.badge === 'NEW' && (
                      <span className="badge-new">NEW</span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        {!collapsed && (
          <div style={{
            margin: 12, padding: 12, borderRadius: 12,
            background: 'linear-gradient(135deg, #f5fbfb, #e6fbf9)',
            border: '1px solid var(--mint-border)',
          }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#153642', marginBottom: 4 }}>
              100% Free & Unlimited
            </div>
            <div style={{ fontSize: 11, color: '#4c5c66', lineHeight: 1.4 }}>
              All AI tools run locally in your browser. Zero credits required.
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
