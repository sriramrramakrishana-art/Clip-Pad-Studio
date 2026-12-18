import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import BatchStudio from './components/BatchStudio';
import AgentStudio from './components/AgentStudio';
import AuthModal from './components/AuthModal';

export default function App() {
  const [userEmail, setUserEmail] = useState(() => localStorage.getItem('ezremove_user') || '');
  const [activeView, setActiveView] = useState('home');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [assets, setAssets] = useState([]);
  const [darkMode, setDarkMode] = useState(false);
  const [lang, setLang] = useState('en');
  const todayKey = new Date().toISOString().slice(0, 10);
  const [showSeasonalAd, setShowSeasonalAd] = useState(
    () => localStorage.getItem('clippad_ad_dismissed_date') !== todayKey
  );
  const month = new Date().getMonth();
  const seasonalText =
    month === 11
      ? '🎄 Christmas Special — Unlock Clip Pad Studio Lifetime Free for just ₹1!'
      : month === 0
        ? '🎉 New Year Special — Unlock Clip Pad Studio Lifetime Free for just ₹1!'
        : '✨ Special Offer — Unlock Clip Pad Studio Lifetime Free for just ₹1!';

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  const handleSaveAsset = (asset) => {
    setAssets((prev) => [asset, ...prev]);
  };

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      {!userEmail && activeView !== 'home' && (
        <AuthModal onAuthenticated={(email) => setUserEmail(email)} />
      )}
      <Sidebar
        activeView={activeView}
        onSelectView={setActiveView}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, overflow: 'hidden' }}>
        {showSeasonalAd && (
          <div style={{
            background: 'linear-gradient(90deg, #0D111E, #1A73E8, #D92B7E)',
            color: '#ffffff', padding: '7px 16px', fontSize: 12.5, fontWeight: 600,
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, position: 'relative',
          }}>
            <span>{seasonalText}</span>
            <button
              onClick={() => {
                localStorage.setItem('clippad_ad_dismissed_date', todayKey);
                setShowSeasonalAd(false);
              }}
              aria-label="Dismiss"
              style={{
                position: 'absolute', right: 12, background: 'transparent',
                border: 'none', color: '#ffffff', cursor: 'pointer', fontSize: 16, lineHeight: 1,
              }}
            >
              ×
            </button>
          </div>
        )}
        <TopBar
          onSelectView={setActiveView}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          userEmail={userEmail}
          darkMode={darkMode}
          onToggleDark={() => setDarkMode((d) => !d)}
          lang={lang}
          onToggleLang={() => setLang((l) => (l === 'en' ? 'ta' : 'en'))}
          onLogout={() => {
            localStorage.removeItem('ezremove_user');
            setUserEmail('');
          }}
        />

        <div style={{ flex: 1, overflowY: 'auto' }}>
          {activeView === 'batch-studio' || activeView === 'create' ? (
            <BatchStudio onSaveToAssets={handleSaveAsset} />
          ) : (
            <AgentStudio
              activeView={activeView}
              assets={assets}
              onOpenBatch={() => setActiveView('create')}
              onSaveToAssets={handleSaveAsset}
            />
          )}
        </div>
      </div>
    </div>
  );
}
