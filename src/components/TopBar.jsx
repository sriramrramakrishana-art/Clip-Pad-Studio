import React, { useState } from 'react';
import { Search, ChevronDown, Menu, Infinity as InfinityIcon, Sparkles, LogOut, Moon, Sun, Globe } from 'lucide-react';
import { MEGA_MENU_CATEGORIES, SOLUTIONS_LIST } from '../data/studioData';

export default function TopBar({ onSelectView, onOpenMobileMenu, userEmail, onLogout, darkMode, onToggleDark, lang, onToggleLang }) {
  const [productOpen, setProductOpen] = useState(false);
  const [solutionsOpen, setSolutionsOpen] = useState(false);
  const [activeCat, setActiveCat] = useState(MEGA_MENU_CATEGORIES[0].id);
  const [searchQuery, setSearchQuery] = useState('');

  const currentCategory = MEGA_MENU_CATEGORIES.find((c) => c.id === activeCat) || MEGA_MENU_CATEGORIES[0];
  const filteredTools = searchQuery.trim()
    ? MEGA_MENU_CATEGORIES.flatMap((c) => c.tools).filter((t) =>
        t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.desc.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : currentCategory.tools;

  return (
    <header style={{
      height: 58,
      background: 'rgba(255,255,255,0.88)',
      backdropFilter: 'blur(10px)',
      borderBottom: '1px solid var(--border-panel)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 20px',
      position: 'relative',
      zIndex: 30,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
        <button
          onClick={onOpenMobileMenu}
          style={{
            display: 'none', background: 'transparent', border: 'none',
            cursor: 'pointer', color: '#424258',
          }}
          className="mobile-menu-btn"
          aria-label="Open menu"
        >
          <Menu size={20} />
        </button>

        {/* Product Mega Menu Trigger */}
        <div
          style={{ position: 'relative' }}
          onMouseEnter={() => { setProductOpen(true); setSolutionsOpen(false); }}
          onMouseLeave={() => setProductOpen(false)}
        >
          <button style={{
            display: 'flex', alignItems: 'center', gap: 4,
            background: 'transparent', border: 'none', cursor: 'pointer',
            fontSize: 14, fontWeight: 500, color: 'var(--text-nav)', padding: '8px 4px',
          }}>
            Product <ChevronDown size={14} />
          </button>

          {productOpen && (
            <div style={{
              position: 'absolute', top: '100%', left: 0, width: 680, maxWidth: '90vw',
              background: '#ffffff', borderRadius: 14, padding: 18,
              boxShadow: '0 12px 36px rgba(0,0,0,0.12)', border: '1px solid var(--border-panel)',
              zIndex: 60,
            }}>
              <div style={{
                display: 'flex', alignItems: 'center', gap: 8,
                background: '#f5fbfb', border: '1px solid var(--mint-border)',
                borderRadius: 10, padding: '8px 12px', marginBottom: 14,
              }}>
                <Search size={15} color="#6b7280" />
                <input
                  type="text"
                  placeholder="Search all tools..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{
                    border: 'none', background: 'transparent', outline: 'none',
                    width: '100%', fontSize: 13, color: '#333',
                  }}
                />
              </div>

              {!searchQuery && (
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 14 }}>
                  {MEGA_MENU_CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => setActiveCat(cat.id)}
                      style={{
                        padding: '6px 12px', borderRadius: 8, border: 'none', cursor: 'pointer',
                        fontSize: 12.5, fontWeight: 600,
                        background: activeCat === cat.id ? 'var(--mint-pill)' : '#f8fafc',
                        color: activeCat === cat.id ? '#0abab5' : '#424258',
                      }}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10 }}>
                {filteredTools.map((tool) => (
                  <button
                    key={tool.id}
                    onClick={() => {
                      onSelectView(tool.id === 'batch-studio' ? 'batch-studio' : 'ai-image');
                      setProductOpen(false);
                    }}
                    style={{
                      textAlign: 'left', padding: '10px 12px', borderRadius: 10,
                      border: '1px solid #f1f5f9', background: '#ffffff', cursor: 'pointer',
                      display: 'flex', flexDirection: 'column', gap: 3,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span style={{ fontSize: 13, fontWeight: 600, color: '#153642' }}>{tool.name}</span>
                      {tool.badge === 'HOT' && <span className="badge-hot">HOT</span>}
                      {tool.badge === 'NEW' && <span className="badge-new">NEW</span>}
                      {tool.badge === 'FREE' && <span className="badge-free">FREE</span>}
                    </div>
                    <span style={{ fontSize: 11.5, color: '#6b7280' }}>{tool.desc}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Solutions Dropdown */}
        <div
          style={{ position: 'relative' }}
          onMouseEnter={() => { setSolutionsOpen(true); setProductOpen(false); }}
          onMouseLeave={() => setSolutionsOpen(false)}
        >
          <button style={{
            display: 'flex', alignItems: 'center', gap: 4,
            background: 'transparent', border: 'none', cursor: 'pointer',
            fontSize: 14, fontWeight: 500, color: 'var(--text-nav)', padding: '8px 4px',
          }}>
            Solutions <ChevronDown size={14} />
          </button>
          {solutionsOpen && (
            <div style={{
              position: 'absolute', top: '100%', left: 0, width: 250,
              background: '#ffffff', borderRadius: 12, padding: 8,
              boxShadow: '0 10px 28px rgba(0,0,0,0.1)', border: '1px solid var(--border-panel)',
              zIndex: 60, display: 'flex', flexDirection: 'column', gap: 2,
            }}>
              {SOLUTIONS_LIST.map((sol) => (
                <button
                  key={sol}
                  onClick={() => { onSelectView('batch-studio'); setSolutionsOpen(false); }}
                  style={{
                    textAlign: 'left', padding: '8px 12px', borderRadius: 8,
                    border: 'none', background: 'transparent', cursor: 'pointer',
                    fontSize: 13, color: '#424258',
                  }}
                >
                  {sol}
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          onClick={() => onSelectView('batch-studio')}
          style={{
            background: 'transparent', border: 'none', cursor: 'pointer',
            fontSize: 14, fontWeight: 500, color: 'var(--text-nav)', padding: '8px 4px',
          }}
        >
          Pricing <span className="badge-free" style={{ marginLeft: 4 }}>Free</span>
        </button>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <button
          onClick={onToggleLang}
          title="Switch Language"
          style={{
            display: 'flex', alignItems: 'center', gap: 4,
            background: '#f8fafc', border: '1px solid var(--border-panel)',
            padding: '5px 10px', borderRadius: 999, fontSize: 12, fontWeight: 600, color: '#153642', cursor: 'pointer',
          }}
        >
          <Globe size={13} /> {lang === 'ta' ? 'தமிழ்' : 'EN'}
        </button>
        <button
          onClick={onToggleDark}
          title="Toggle Dark Mode"
          style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: '#f8fafc', border: '1px solid var(--border-panel)',
            padding: 6, borderRadius: 999, color: '#153642', cursor: 'pointer',
          }}
        >
          {darkMode ? <Sun size={15} /> : <Moon size={15} />}
        </button>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 6,
          background: '#ecfdf5', border: '1px solid #a7f3d0',
          padding: '5px 12px', borderRadius: 999, fontSize: 12.5, fontWeight: 600, color: '#059669',
        }}>
          <InfinityIcon size={15} /> Unlimited Free Credits
        </div>
        {userEmail && (
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8,
            background: '#f8fafc', border: '1px solid var(--border-panel)',
            padding: '4px 10px', borderRadius: 999, fontSize: 12, color: '#153642',
          }}>
            <span style={{ fontWeight: 600 }}>{localStorage.getItem('ezremove_reg_id') || 'EZ-USER'}</span>
            <button
              onClick={onLogout}
              title="Log out"
              style={{
                background: 'transparent', border: 'none', cursor: 'pointer',
                color: '#6b7280', display: 'flex', padding: 2,
              }}
            >
              <LogOut size={14} />
            </button>
          </div>
        )}
        <button
          onClick={() => onSelectView('agent')}
          className="cta-gradient"
          style={{
            padding: '7px 14px', borderRadius: 999, fontSize: 13, fontWeight: 600,
            display: 'flex', alignItems: 'center', gap: 6,
          }}
        >
          <Sparkles size={14} /> AI Agent
        </button>
      </div>
    </header>
  );
}
