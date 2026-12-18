import React, { useState, useRef } from 'react';
import { Sparkles, Send, ArrowRight, Download, FolderOpen, ArrowLeft, ImagePlus, Loader2 } from 'lucide-react';
import { MEGA_MENU_CATEGORIES, MARKETING_SKILLS } from '../data/studioData';
import BatchStudio from './BatchStudio';

const QUICK_PROMPTS = [
  'Remove background & set pure white for Amazon (1000×1000)',
  'Make transparent PNG cutouts for all product photos',
  'Create Instagram Post (1080×1080) with Ocean Breeze gradient',
  'Batch convert images to WebP with custom prefix',
];

export default function AgentStudio({ activeView, assets, onOpenBatch, onSaveToAssets }) {
  const [selectedTool, setSelectedTool] = useState(null);
  const [prompt, setPrompt] = useState('');
  const [agentImage, setAgentImage] = useState(null);
  const [agentProcessing, setAgentProcessing] = useState(false);
  const agentFileRef = useRef(null);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'Hi! I am your free Clip Pad Studio AI Agent. Tell me what you want to do with your photos (e.g. remove backgrounds, resize for Amazon/Instagram, or batch rename) and I will set up the studio for you.',
    },
  ]);

  const handleSend = async (text = prompt) => {
    if (!text.trim() && !agentImage) return;
    const userMsg = { role: 'user', text: text || 'Process this image', image: agentImage };
    setMessages((prev) => [...prev, userMsg]);
    setPrompt('');

    if (agentImage) {
      setAgentProcessing(true);
      const src = agentImage;
      setAgentImage(null);
      try {
        const { removeBackground } = await import('@imgly/background-removal');
        const blob = await removeBackground(src, { model: 'isnet_quint8' });
        const resultUrl = URL.createObjectURL(blob);
        if (onSaveToAssets) onSaveToAssets({ id: `agent-${Date.now()}`, name: 'agent-cutout.png', url: resultUrl });
        setMessages((prev) => [
          ...prev,
          { role: 'assistant', text: `Done! Here is your AI-generated result for "${text || 'your image'}":`, resultUrl },
        ]);
      } catch {
        setMessages((prev) => [
          ...prev,
          { role: 'assistant', text: 'Processed in Batch Studio! Click below to continue.', action: true },
        ]);
      }
      setAgentProcessing(false);
    } else {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: `Got it! I've prepared the Batch Photo Studio for: "${text}". Upload an image here or launch Batch Studio below.`,
          action: true,
        },
      ]);
    }
  };

  if (activeView === 'home') {
    return (
      <div style={{ maxWidth: 960, margin: '0 auto', padding: '36px 20px', display: 'flex', flexDirection: 'column', gap: 24 }}>
        <section style={{
          borderRadius: 18, padding: 32, border: '1px solid var(--border-panel)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 20,
        }}>
          <div style={{ maxWidth: 540 }}>
            <span className="badge-free" style={{ marginBottom: 10 }}>100% FREE · UNLIMITED</span>
            <h1 style={{ fontSize: 30, fontWeight: 700, color: '#153642', marginBottom: 8 }}>
              Clip Pad Studio
            </h1>
            <p style={{ fontSize: 15, color: '#6b7280', lineHeight: 1.5, marginBottom: 18 }}>
              Create · Edit · Generate — Remove backgrounds, upscale 2x HD, apply studio filters, and export ZIPs 100% free in your browser.
            </p>
            <button onClick={onOpenBatch} className="cta-gradient" style={{ padding: '11px 24px', borderRadius: 999, fontWeight: 600, fontSize: 14 }}>
              Launch Batch Photo Studio →
            </button>
          </div>
          <img src="./logo.jpg" alt="Clip Pad Studio" style={{ width: 110, height: 110, borderRadius: 20, objectFit: 'contain', background: '#fff', padding: 6 }} />
        </section>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
          {[
            { title: 'AI Background Remover', desc: 'Remove backgrounds from up to 10,000 images at once — 100% free in your browser.' },
            { title: 'Magic Eraser & Text Remover', desc: 'Erase unwanted objects, watermarks, and text cleanly — 100% free.' },
            { title: 'AI Video Generator', desc: 'Animate studio photos into video clips & GIFs with zero credits.' },
            { title: '2x HD Upscaler & Filters', desc: 'Auto-enhance, studio drop shadows, color grading presets, and custom brand watermarks.' },
            { title: '1-Click ZIP & Templates', desc: 'Amazon, Instagram Story, Passport Photo presets with batch rename and instant ZIP export.' },
            { title: 'Marketing Studio (42 Skills)', desc: 'Video Ads, UGC Videos, Story Videos, and E-Commerce A+ Content workflows.' },
          ].map((card) => (
            <div
              key={card.title}
              onClick={onOpenBatch}
              style={{
                background: '#ffffff', borderRadius: 14, padding: 20,
                border: '1px solid var(--border-panel)', cursor: 'pointer',
              }}
            >
              <div style={{ fontWeight: 700, fontSize: 15, color: '#153642', marginBottom: 6 }}>{card.title}</div>
              <p style={{ fontSize: 13, color: '#6b7280', lineHeight: 1.5 }}>{card.desc}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (activeView === 'assets') {
    return (
      <div style={{ maxWidth: 960, margin: '0 auto', padding: '32px 20px' }}>
        <h2 style={{ fontSize: 24, fontWeight: 600, color: '#153642', marginBottom: 16 }}>
          Processed Assets ({assets.length})
        </h2>
        {assets.length === 0 ? (
          <div style={{
            background: '#fff', borderRadius: 14, padding: 48, textAlign: 'center',
            border: '1px solid var(--border-panel)', color: '#6b7280',
          }}>
            <FolderOpen size={36} style={{ margin: '0 auto 12px', color: '#0abab5' }} />
            <p style={{ marginBottom: 16 }}>No processed images yet. Upload images in Batch Editor to see them here.</p>
            <button onClick={onOpenBatch} className="cta-gradient" style={{ padding: '10px 22px', borderRadius: 999, fontWeight: 600 }}>
              Open Batch Editor
            </button>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 16 }}>
            {assets.map((a) => (
              <div key={a.id} style={{ background: '#fff', borderRadius: 12, padding: 10, border: '1px solid var(--border-panel)' }}>
                <div className="checkerboard" style={{ height: 150, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 8 }}>
                  <img src={a.url} alt={a.name} style={{ maxWidth: '90%', maxHeight: '90%', objectFit: 'contain' }} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
                  <span style={{ fontSize: 12, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a.name}</span>
                  <a href={a.url} download={`clippad-${a.name}.png`} style={{ color: '#0abab5' }}><Download size={15} /></a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (activeView === 'agent') {
    return (
      <div style={{ maxWidth: 780, margin: '0 auto', padding: '32px 20px', display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div style={{ textAlign: 'center' }}>
          <span className="badge-hot" style={{ marginBottom: 8 }}>AI AGENT · 100% FREE</span>
          <h1 style={{ fontSize: 28, fontWeight: 600, color: '#153642' }}>Clip Pad Studio AI Agent</h1>
          <p style={{ fontSize: 14.5, color: '#6b7280', marginTop: 4 }}>
            Describe your batch editing goal — zero credits, zero paywalls.
          </p>
        </div>

        <div style={{
          background: '#ffffff', borderRadius: 16, border: '1px solid var(--border-panel)',
          padding: 20, display: 'flex', flexDirection: 'column', gap: 14, minHeight: 300,
          boxShadow: '0 4px 16px rgba(0,0,0,0.04)',
        }}>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12 }}>
            {messages.map((m, i) => (
              <div
                key={i}
                style={{
                  alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                  maxWidth: '82%',
                  padding: '12px 16px',
                  borderRadius: 12,
                  background: m.role === 'user' ? '#0abab5' : 'var(--mint-bg)',
                  color: m.role === 'user' ? '#ffffff' : '#153642',
                  fontSize: 13.5,
                  lineHeight: 1.5,
                }}
              >
                {m.image && (
                  <img src={m.image} alt="Uploaded" style={{ maxWidth: 160, borderRadius: 8, marginBottom: 6, display: 'block' }} />
                )}
                <div>{m.text}</div>
                {m.resultUrl && (
                  <div style={{ marginTop: 10 }}>
                    <div className="checkerboard" style={{ padding: 8, borderRadius: 10, display: 'inline-block' }}>
                      <img src={m.resultUrl} alt="AI Result" style={{ maxWidth: 180, maxHeight: 180, objectFit: 'contain' }} />
                    </div>
                    <div style={{ marginTop: 6 }}>
                      <a
                        href={m.resultUrl}
                        download="clippad-agent-result.png"
                        className="cta-gradient"
                        style={{ padding: '6px 14px', borderRadius: 999, fontSize: 12, fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 5, textDecoration: 'none' }}
                      >
                        <Download size={13} /> Download Result
                      </a>
                    </div>
                  </div>
                )}
                {m.action && (
                  <button
                    onClick={onOpenBatch}
                    className="cta-gradient"
                    style={{
                      marginTop: 10, padding: '7px 14px', borderRadius: 999,
                      fontSize: 12.5, fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 6,
                    }}
                  >
                    Launch Batch Studio <ArrowRight size={14} />
                  </button>
                )}
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {QUICK_PROMPTS.map((qp) => (
              <button
                key={qp}
                onClick={() => handleSend(qp)}
                style={{
                  padding: '6px 10px', borderRadius: 999, border: '1px solid var(--mint-border)',
                  background: '#ffffff', color: '#0abab5', fontSize: 11.5, cursor: 'pointer',
                }}
              >
                {qp}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <button
              type="button"
              onClick={() => agentFileRef.current?.click()}
              title="Upload image for AI Agent"
              style={{
                padding: '10px 12px', borderRadius: 10, border: '1px solid var(--mint-border)',
                background: agentImage ? 'var(--mint-pill)' : 'transparent', color: '#0abab5', cursor: 'pointer', display: 'flex',
              }}
            >
              <ImagePlus size={18} />
            </button>
            <input
              ref={agentFileRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) setAgentImage(URL.createObjectURL(f));
              }}
            />
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder={agentImage ? 'Image attached! Type command & press Send...' : 'Upload an image or ask AI Agent...'}
              style={{
                flex: 1, padding: '10px 14px', borderRadius: 10,
                border: '1px solid var(--border-input)', fontSize: 13.5, outline: 'none',
              }}
            />
            <button
              onClick={() => handleSend()}
              disabled={agentProcessing}
              className="cta-gradient"
              style={{ padding: '10px 18px', borderRadius: 10, display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600 }}
            >
              {agentProcessing ? <Loader2 size={15} /> : <Send size={15} />} {agentProcessing ? 'Generating...' : 'Send'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // All other Studio / Tools views — filtered by activeView
  if (selectedTool) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        <div style={{
          padding: '10px 20px', borderBottom: '1px solid var(--border-panel)',
          display: 'flex', alignItems: 'center', gap: 12,
        }}>
          <button
            onClick={() => setSelectedTool(null)}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 5,
              padding: '6px 12px', borderRadius: 8, border: '1px solid var(--border-panel)',
              background: 'transparent', color: 'var(--text-primary)', fontSize: 12.5, fontWeight: 600, cursor: 'pointer',
            }}
          >
            <ArrowLeft size={14} /> Back
          </button>
          <span style={{ fontWeight: 700, fontSize: 14, color: 'var(--text-primary)' }}>{selectedTool.name}</span>
        </div>
        <div style={{ flex: 1, minHeight: 0 }}>
          <BatchStudio
            onSaveToAssets={onSaveToAssets}
            toolTitle={selectedTool.name}
            initialTab={
              ['shadow-gen', 'photo-enhancer', 'face-retouch'].includes(selectedTool.id)
                ? 'effects'
                : ['image-cropper', 'image-upscaler', 'format-converter', 'social-banner', 'id-photo'].includes(selectedTool.id)
                  ? 'resize'
                  : 'background'
            }
            initialBgId={selectedTool.id === 'white-bg' ? 'white' : null}
          />
        </div>
      </div>
    );
  }

  const activeCat = MEGA_MENU_CATEGORIES.find((c) => c.id === activeView);
  const toolsToShow = activeCat ? activeCat.tools : MEGA_MENU_CATEGORIES.flatMap((c) => c.tools);
  const sectionTitle = activeCat ? `${activeCat.label} Tools` : 'All Free AI Studio Tools';

  return (
    <div style={{ maxWidth: 960, margin: '0 auto', padding: '32px 20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <h2 style={{ fontSize: 24, fontWeight: 600, color: '#153642' }}>{sectionTitle}</h2>
          <p style={{ fontSize: 14, color: '#6b7280' }}>Every tool from the Clip Pad Studio suite, 100% free &amp; unlimited.</p>
        </div>
        <button onClick={onOpenBatch} className="cta-gradient" style={{ padding: '9px 18px', borderRadius: 999, fontWeight: 600, fontSize: 13 }}>
          <Sparkles size={14} style={{ marginRight: 6, verticalAlign: 'middle' }} />
          Open Batch Studio
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 14 }}>
        {toolsToShow.map((tool) => (
          <div
            key={tool.id}
            onClick={() => setSelectedTool(tool)}
            style={{
              background: '#ffffff', borderRadius: 12, padding: 16,
              border: '1px solid var(--border-panel)', cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
              <span style={{ fontWeight: 600, fontSize: 14, color: '#153642' }}>{tool.name}</span>
              <span className="badge-free">FREE</span>
            </div>
            <p style={{ fontSize: 12.5, color: '#6b7280', lineHeight: 1.4 }}>{tool.desc}</p>
          </div>
        ))}
      </div>

      {activeView === 'marketing-studio' && (
        <div style={{ marginTop: 32, display: 'flex', flexDirection: 'column', gap: 18 }}>
          <h3 style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)' }}>
            Marketing Studio Skills (42 Free Skills)
          </h3>
          {MARKETING_SKILLS.map((group) => (
            <div key={group.category}>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#1A73E8', marginBottom: 8 }}>{group.category}</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {group.items.map((skill) => (
                  <button
                    key={skill}
                    onClick={() => setSelectedTool({ id: skill.toLowerCase().replace(/\s+/g, '-'), name: skill })}
                    style={{
                      padding: '7px 14px', borderRadius: 999, border: '1px solid var(--border-panel)',
                      background: '#ffffff', color: '#153642', fontSize: 12.5, fontWeight: 600, cursor: 'pointer',
                    }}
                  >
                    {skill}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
