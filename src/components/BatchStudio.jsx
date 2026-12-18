import React, { useState, useRef, useEffect } from 'react';
import {
  Upload, Layers, Trash2, Download, Sparkles, CheckSquare, Square,
  Palette, Maximize2, FileText, Loader2, Eye, Plus, Archive
} from 'lucide-react';
import JSZip from 'jszip';
import { BG_PRESETS, RESIZE_PRESETS } from '../data/studioData';

export default function BatchStudio({ onSaveToAssets, initialTab = 'background', initialBgId = null, toolTitle = null }) {
  const [items, setItems] = useState([]);
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [activeTab, setActiveTab] = useState(initialTab);
  const [bgPreset, setBgPreset] = useState(
    initialBgId ? (BG_PRESETS.find((b) => b.id === initialBgId) || BG_PRESETS[0]) : BG_PRESETS[0]
  );
  const [customColor, setCustomColor] = useState('#0abab5');
  const [resizePreset, setResizePreset] = useState(RESIZE_PRESETS[0]);
  const [exportFormat, setExportFormat] = useState('png');
  const [renamePrefix, setRenamePrefix] = useState('clippad-studio');
  const [isProcessingAll, setIsProcessingAll] = useState(false);
  const [showOriginal, setShowOriginal] = useState(false);
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [saturate, setSaturate] = useState(100);
  const [dropShadow, setDropShadow] = useState(false);
  const [watermarkText, setWatermarkText] = useState('');
  const [watermarkOpacity, setWatermarkOpacity] = useState(45);
  const [upscaleFactor, setUpscaleFactor] = useState(1);
  const [exportQuality, setExportQuality] = useState(92);
  const [customWidth, setCustomWidth] = useState('');
  const [customHeight, setCustomHeight] = useState('');
  const [customBgUrl, setCustomBgUrl] = useState(null);
  const [rotation, setRotation] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [isGeneratingVideo, setIsGeneratingVideo] = useState(false);
  const fileInputRef = useRef(null);
  const bgInputRef = useRef(null);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'a' && items.length > 0) {
        e.preventDefault();
        setSelectedIds(new Set(items.map((it) => it.id)));
      } else if (e.key === 'Delete' && selectedIds.size > 0) {
        setItems((prev) => prev.filter((it) => !selectedIds.has(it.id)));
        setSelectedIds(new Set());
      } else if (e.code === 'Space' && items.length > 0) {
        e.preventDefault();
        setShowOriginal((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [items, selectedIds]);

  const handleFiles = (fileList) => {
    const validFiles = Array.from(fileList).filter((f) =>
      ['image/jpeg', 'image/png', 'image/webp'].includes(f.type)
    );
    const newItems = validFiles.map((file, idx) => ({
      id: `${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 7)}`,
      file,
      name: file.name,
      originalUrl: URL.createObjectURL(file),
      processedUrl: null,
      status: 'idle', // idle | processing | done | error
    }));
    setItems((prev) => [...prev, ...newItems]);
  };

  const processSingle = async (item) => {
    setItems((prev) =>
      prev.map((it) => (it.id === item.id ? { ...it, status: 'processing' } : it))
    );
    try {
      const { removeBackground } = await import('@imgly/background-removal');
      const blob = await removeBackground(item.originalUrl, { model: 'isnet_quint8' });
      const url = URL.createObjectURL(blob);
      setItems((prev) =>
        prev.map((it) => (it.id === item.id ? { ...it, processedUrl: url, status: 'done' } : it))
      );
      if (onSaveToAssets) {
        onSaveToAssets({ id: item.id, name: item.name, url });
      }
    } catch (err) {
      console.error('Background removal error:', err);
      setItems((prev) =>
        prev.map((it) => (it.id === item.id ? { ...it, status: 'error' } : it))
      );
    }
  };

  const processAll = async () => {
    setIsProcessingAll(true);
    const pending = items.filter((it) => it.status !== 'done');
    for (const item of pending) {
      await processSingle(item);
    }
    setIsProcessingAll(false);
  };

  const renderCompositedBlob = async (item) => {
    const srcUrl = item.processedUrl || item.originalUrl;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    await new Promise((res, rej) => {
      img.onload = res;
      img.onerror = rej;
      img.src = srcUrl;
    });

    const baseW = Number(customWidth) > 0 ? Number(customWidth) : (resizePreset.width || img.naturalWidth);
    const baseH = Number(customHeight) > 0 ? Number(customHeight) : (resizePreset.height || img.naturalHeight);
    const targetW = baseW * upscaleFactor;
    const targetH = baseH * upscaleFactor;
    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');

    if (bgPreset.id === 'custom-image' && customBgUrl) {
      const bgImg = new Image();
      bgImg.crossOrigin = 'anonymous';
      await new Promise((res, rej) => {
        bgImg.onload = res;
        bgImg.onerror = rej;
        bgImg.src = customBgUrl;
      });
      ctx.drawImage(bgImg, 0, 0, targetW, targetH);
    } else if (bgPreset.id === 'custom') {
      ctx.fillStyle = customColor;
      ctx.fillRect(0, 0, targetW, targetH);
    } else if (bgPreset.type === 'solid') {
      ctx.fillStyle = bgPreset.value;
      ctx.fillRect(0, 0, targetW, targetH);
    } else if (bgPreset.type === 'gradient') {
      const grad = ctx.createLinearGradient(0, 0, targetW, targetH);
      if (bgPreset.id === 'sunset') {
        grad.addColorStop(0, '#ff9a9e');
        grad.addColorStop(1, '#fecfef');
      } else if (bgPreset.id === 'ocean') {
        grad.addColorStop(0, '#a1c4fd');
        grad.addColorStop(1, '#c2e9fb');
      } else {
        grad.addColorStop(0, '#f3f4f6');
        grad.addColorStop(1, '#d1d5db');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, targetW, targetH);
    } else if (exportFormat === 'jpg') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, targetW, targetH);
    }

    const scale = Math.min(targetW / img.naturalWidth, targetH / img.naturalHeight);
    const drawW = img.naturalWidth * scale;
    const drawH = img.naturalHeight * scale;
    const dx = (targetW - drawW) / 2;
    const dy = (targetH - drawH) / 2;

    ctx.save();
    ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturate}%)`;
    if (dropShadow) {
      ctx.shadowColor = 'rgba(0, 0, 0, 0.28)';
      ctx.shadowBlur = Math.max(12, targetW * 0.025);
      ctx.shadowOffsetY = Math.max(6, targetH * 0.012);
    }
    ctx.translate(targetW / 2, targetH / 2);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.scale(flipH ? -1 : 1, 1);
    ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();

    if (watermarkText.trim()) {
      ctx.save();
      ctx.globalAlpha = watermarkOpacity / 100;
      ctx.font = `600 ${Math.max(16, Math.round(targetW * 0.032))}px sans-serif`;
      ctx.fillStyle = '#153642';
      ctx.textAlign = 'right';
      ctx.fillText(watermarkText.trim(), targetW - 24, targetH - 24);
      ctx.restore();
    }

    const mime = exportFormat === 'jpg' ? 'image/jpeg' : exportFormat === 'webp' ? 'image/webp' : 'image/png';
    return new Promise((res) => canvas.toBlob(res, mime, exportQuality / 100));
  };

  const downloadSingle = async (item, index) => {
    const blob = await renderCompositedBlob(item);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${renamePrefix}-${index + 1}.${exportFormat}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadZip = async () => {
    const zip = new JSZip();
    for (let i = 0; i < items.length; i++) {
      const blob = await renderCompositedBlob(items[i]);
      zip.file(`${renamePrefix}-${i + 1}.${exportFormat}`, blob);
    }
    const content = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(content);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${renamePrefix}-batch.zip`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const generateVideo = async () => {
    if (items.length === 0) return;
    setIsGeneratingVideo(true);
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 1080;
      canvas.height = 1080;
      const ctx = canvas.getContext('2d');
      const stream = canvas.captureStream(30);
      const recorder = new MediaRecorder(stream, { mimeType: 'video/webm' });
      const chunks = [];
      recorder.ondataavailable = (e) => e.data.size > 0 && chunks.push(e.data);
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${renamePrefix}-video.webm`;
        a.click();
        URL.revokeObjectURL(url);
        setIsGeneratingVideo(false);
      };
      recorder.start();
      for (const item of items) {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        await new Promise((res) => {
          img.onload = res;
          img.src = item.processedUrl || item.originalUrl;
        });
        ctx.fillStyle = bgPreset.type === 'solid' ? bgPreset.value : '#0D111E';
        ctx.fillRect(0, 0, 1080, 1080);
        const scale = Math.min(1080 / img.naturalWidth, 1080 / img.naturalHeight);
        const w = img.naturalWidth * scale;
        const h = img.naturalHeight * scale;
        ctx.drawImage(img, (1080 - w) / 2, (1080 - h) / 2, w, h);
        await new Promise((r) => setTimeout(r, 1200));
      }
      recorder.stop();
    } catch {
      setIsGeneratingVideo(false);
    }
  };

  const toggleSelect = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const deleteSelected = () => {
    setItems((prev) => prev.filter((it) => !selectedIds.has(it.id)));
    setSelectedIds(new Set());
  };

  // Pre-upload Hero View
  if (items.length === 0) {
    return (
      <div style={{ maxWidth: 720, margin: '0 auto', padding: '40px 20px 60px' }}>
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <h1 style={{ fontSize: 32, fontWeight: 500, lineHeight: 1.25, color: '#153642', marginBottom: 8 }}>
            {toolTitle || 'Batch Image Processing'}
          </h1>
          <p style={{ fontSize: 16, color: 'var(--text-subtitle)' }}>
            Upload your images — we’ll set up the workspace for you. 100% Free &amp; Unlimited.
          </p>
        </div>

        <section
          style={{
            background: '#ffffff',
            borderRadius: 12,
            padding: 24,
            boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
          }}
        >
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              handleFiles(e.dataTransfer.files);
            }}
            onClick={() => fileInputRef.current?.click()}
            style={{
              minHeight: 360,
              background: 'var(--mint-bg)',
              border: '2px dashed var(--mint-border)',
              borderRadius: 16,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 32,
              cursor: 'pointer',
              textAlign: 'center',
            }}
          >
            <div style={{
              width: 64, height: 64, borderRadius: 16, background: '#ffffff',
              boxShadow: '0 4px 14px rgba(10,186,181,0.14)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              marginBottom: 18, color: '#0abab5',
            }}>
              <Layers size={30} />
            </div>

            <h2 style={{ fontSize: 20, fontWeight: 600, color: '#153642', marginBottom: 6 }}>
              {toolTitle ? `Upload images for ${toolTitle}` : 'Batch edit up to 10,000 images at once'}
            </h2>
            <p style={{ fontSize: 14, color: '#6b7280', marginBottom: 20 }}>
              Drag and drop images or click to upload
            </p>

            <button
              type="button"
              className="cta-gradient"
              style={{
                padding: '11px 28px', borderRadius: 999, fontSize: 15, fontWeight: 600,
                display: 'inline-flex', alignItems: 'center', gap: 8, marginBottom: 20,
              }}
            >
              <Upload size={17} /> Upload
            </button>

            <div style={{ display: 'flex', gap: 8 }}>
              {['JPG', 'PNG', 'WebP'].map((fmt) => (
                <span
                  key={fmt}
                  style={{
                    background: 'var(--mint-pill)',
                    border: '1px solid var(--mint-border)',
                    color: 'var(--brand-teal-text)',
                    fontSize: 12, fontWeight: 600, padding: '3px 10px', borderRadius: 999,
                  }}
                >
                  {fmt}
                </span>
              ))}
            </div>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            style={{ display: 'none' }}
            onChange={(e) => handleFiles(e.target.files)}
          />
        </section>
      </div>
    );
  }

  // Post-upload Batch Studio Workspace
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Canvas Toolbar */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '12px 20px', background: '#ffffff', borderBottom: '1px solid var(--border-panel)',
        flexWrap: 'wrap', gap: 10,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontWeight: 700, fontSize: 15, color: '#153642' }}>
            Batch Studio ({items.length} {items.length === 1 ? 'image' : 'images'})
          </span>
          <button
            onClick={() => fileInputRef.current?.click()}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 5,
              padding: '6px 12px', borderRadius: 8, border: '1px solid var(--mint-border)',
              background: 'var(--mint-bg)', color: '#0abab5', fontSize: 12.5, fontWeight: 600, cursor: 'pointer',
            }}
          >
            <Plus size={14} /> Add Images
          </button>
          <button
            onClick={() => setShowOriginal((v) => !v)}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 5,
              padding: '6px 12px', borderRadius: 8, border: '1px solid var(--border-input)',
              background: showOriginal ? '#153642' : '#ffffff',
              color: showOriginal ? '#ffffff' : '#424258', fontSize: 12.5, fontWeight: 500, cursor: 'pointer',
            }}
          >
            <Eye size={14} /> {showOriginal ? 'Showing Original' : 'Compare Original'}
          </button>
          {selectedIds.size > 0 && (
            <button
              onClick={deleteSelected}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 5,
                padding: '6px 12px', borderRadius: 8, border: '1px solid #fecaca',
                background: 'var(--danger-bg)', color: 'var(--danger)', fontSize: 12.5, fontWeight: 600, cursor: 'pointer',
              }}
            >
              <Trash2 size={14} /> Delete ({selectedIds.size})
            </button>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button
            onClick={processAll}
            disabled={isProcessingAll}
            className="cta-gradient"
            style={{
              padding: '8px 16px', borderRadius: 10, fontSize: 13, fontWeight: 600,
              display: 'inline-flex', alignItems: 'center', gap: 6,
            }}
          >
            {isProcessingAll ? <Loader2 size={15} className="spin" /> : <Sparkles size={15} />}
            {isProcessingAll ? 'Removing Backgrounds...' : 'Remove All Backgrounds (Free AI)'}
          </button>
          <button
            onClick={downloadZip}
            style={{
              padding: '8px 16px', borderRadius: 10, fontSize: 13, fontWeight: 600,
              background: '#153642', color: '#ffffff', border: 'none', cursor: 'pointer',
              display: 'inline-flex', alignItems: 'center', gap: 6,
            }}
          >
            <Archive size={15} /> Download ZIP
          </button>
          <button
            onClick={generateVideo}
            disabled={isGeneratingVideo}
            style={{
              padding: '8px 16px', borderRadius: 10, fontSize: 13, fontWeight: 600,
              background: '#D92B7E', color: '#ffffff', border: 'none', cursor: 'pointer',
              display: 'inline-flex', alignItems: 'center', gap: 6,
            }}
          >
            {isGeneratingVideo ? 'Creating Video...' : 'Generate Video (.webm)'}
          </button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp"
          style={{ display: 'none' }}
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>

      {/* Split Workspace: Grid + Right Tools Panel */}
      <div style={{ display: 'flex', flex: 1, minHeight: 0, overflow: 'hidden' }}>
        <main style={{ flex: 1, overflowY: 'auto', padding: 20 }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))',
            gap: 16,
          }}>
            {items.map((item, idx) => {
              const isSelected = selectedIds.has(item.id);
              const displayUrl = showOriginal ? item.originalUrl : (item.processedUrl || item.originalUrl);
              return (
                <div
                  key={item.id}
                  style={{
                    background: '#ffffff',
                    borderRadius: 12,
                    border: isSelected ? '2px solid #0abab5' : '1px solid var(--border-panel)',
                    overflow: 'hidden',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  <div
                    className="checkerboard"
                    style={{
                      position: 'relative',
                      height: 180,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background:
                        !showOriginal && item.processedUrl && bgPreset.id !== 'transparent'
                          ? bgPreset.id === 'custom'
                            ? customColor
                            : bgPreset.value
                          : undefined,
                    }}
                  >
                    <img
                      src={displayUrl}
                      alt={item.name}
                      style={{
                        maxWidth: '90%',
                        maxHeight: '90%',
                        objectFit: 'contain',
                        transform: showOriginal ? 'none' : `rotate(${rotation}deg) scaleX(${flipH ? -1 : 1})`,
                        filter: showOriginal
                          ? 'none'
                          : `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturate}%)${dropShadow ? ' drop-shadow(0 8px 14px rgba(0,0,0,0.28))' : ''}`,
                      }}
                    />
                    {!showOriginal && watermarkText.trim() && (
                      <span style={{
                        position: 'absolute', bottom: 8, right: 10,
                        fontSize: 11, fontWeight: 700, color: '#153642',
                        opacity: watermarkOpacity / 100, pointerEvents: 'none',
                      }}>
                        {watermarkText}
                      </span>
                    )}
                    <button
                      onClick={() => toggleSelect(item.id)}
                      style={{
                        position: 'absolute', top: 8, left: 8,
                        background: 'rgba(255,255,255,0.9)', border: 'none',
                        borderRadius: 6, padding: 4, cursor: 'pointer', color: '#0abab5',
                      }}
                    >
                      {isSelected ? <CheckSquare size={16} /> : <Square size={16} color="#9ca3af" />}
                    </button>
                    {item.status === 'processing' && (
                      <div style={{
                        position: 'absolute', inset: 0, background: 'rgba(255,255,255,0.75)',
                        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                        gap: 6, fontSize: 12, fontWeight: 600, color: '#0abab5',
                      }}>
                        <Loader2 size={22} /> Processing AI...
                      </div>
                    )}
                  </div>

                  <div style={{ padding: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <div style={{
                      fontSize: 12, fontWeight: 500, color: '#333',
                      whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                    }}>
                      {renamePrefix}-{idx + 1}.{exportFormat}
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        onClick={() => processSingle(item)}
                        disabled={item.status === 'processing'}
                        style={{
                          flex: 1, padding: '6px 8px', borderRadius: 8, border: 'none',
                          background: item.status === 'done' ? '#ecfdf5' : 'var(--mint-pill)',
                          color: item.status === 'done' ? '#059669' : '#0abab5',
                          fontSize: 11.5, fontWeight: 600, cursor: 'pointer',
                        }}
                      >
                        {item.status === 'done' ? 'Done ✓' : 'Remove BG'}
                      </button>
                      <button
                        onClick={() => downloadSingle(item, idx)}
                        title="Download"
                        style={{
                          padding: '6px 8px', borderRadius: 8, border: '1px solid var(--border-input)',
                          background: '#ffffff', color: '#424258', cursor: 'pointer',
                        }}
                      >
                        <Download size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </main>

        {/* Right Tools Panel */}
        <aside style={{
          width: 290, background: '#ffffff', borderLeft: '1px solid var(--border-panel)',
          display: 'flex', flexDirection: 'column', overflowY: 'auto',
        }}>
          <div style={{ display: 'flex', borderBottom: '1px solid var(--border-panel)', padding: '8px 10px', gap: 4 }}>
            {[
              { id: 'background', label: 'BG', icon: Palette },
              { id: 'effects', label: 'Effects', icon: Sparkles },
              { id: 'resize', label: 'Resize', icon: Maximize2 },
              { id: 'rename', label: 'Rename', icon: FileText },
            ].map((t) => {
              const Icon = t.icon;
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id)}
                  style={{
                    flex: 1, padding: '8px 4px', borderRadius: 8, border: 'none', cursor: 'pointer',
                    background: active ? 'var(--mint-pill)' : 'transparent',
                    color: active ? '#0abab5' : '#6b7280',
                    fontSize: 12, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4,
                  }}
                >
                  <Icon size={14} /> {t.label}
                </button>
              );
            })}
          </div>

          <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 16 }}>
            {activeTab === 'background' && (
              <>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#153642' }}>Background Presets</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
                  {BG_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      onClick={() => setBgPreset(preset)}
                      style={{
                        padding: 8, borderRadius: 10, cursor: 'pointer',
                        border: bgPreset.id === preset.id ? '2px solid #0abab5' : '1px solid var(--border-panel)',
                        background: '#ffffff', display: 'flex', alignItems: 'center', gap: 8,
                      }}
                    >
                      <span
                        className={preset.type === 'transparent' ? 'checkerboard' : ''}
                        style={{
                          width: 22, height: 22, borderRadius: 6, flexShrink: 0,
                          border: '1px solid #e5e7eb',
                          background: preset.type !== 'transparent' ? preset.value : undefined,
                        }}
                      />
                      <span style={{ fontSize: 11.5, fontWeight: 500, color: '#333' }}>{preset.label}</span>
                    </button>
                  ))}
                </div>

                <div>
                  <div style={{ fontSize: 12.5, fontWeight: 600, color: '#153642', marginBottom: 6 }}>Custom Background Image</div>
                  <button
                    onClick={() => bgInputRef.current?.click()}
                    style={{
                      width: '100%', padding: '8px 10px', borderRadius: 8,
                      border: '1px dashed var(--mint-border)', background: 'var(--mint-bg)',
                      color: '#0abab5', fontSize: 12, fontWeight: 600, cursor: 'pointer',
                    }}
                  >
                    {customBgUrl ? 'Change Background Image ✓' : '+ Upload Background Image'}
                  </button>
                  <input
                    ref={bgInputRef}
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        setCustomBgUrl(URL.createObjectURL(f));
                        setBgPreset({ id: 'custom-image', label: 'Custom Image', type: 'image', value: '' });
                      }
                    }}
                  />
                </div>

                <div>
                  <div style={{ fontSize: 12.5, fontWeight: 600, color: '#153642', marginBottom: 6 }}>Custom Color</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <input
                      type="color"
                      value={customColor}
                      onChange={(e) => {
                        setCustomColor(e.target.value);
                        setBgPreset({ id: 'custom', label: 'Custom', type: 'solid', value: e.target.value });
                      }}
                      style={{ width: 38, height: 34, border: 'none', borderRadius: 6, cursor: 'pointer' }}
                    />
                    <span style={{ fontSize: 12.5, color: '#6b7280' }}>{customColor}</span>
                  </div>
                </div>
              </>
            )}

            {activeTab === 'effects' && (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 13, fontWeight: 600, color: '#153642' }}>Color &amp; Enhance</span>
                  <button
                    onClick={() => { setBrightness(106); setContrast(108); setSaturate(112); }}
                    style={{
                      padding: '4px 10px', borderRadius: 999, border: '1px solid var(--mint-border)',
                      background: 'var(--mint-pill)', color: '#0abab5', fontSize: 11, fontWeight: 600, cursor: 'pointer',
                    }}
                  >
                    Auto-Enhance
                  </button>
                </div>

                <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                  {[
                    { label: 'Reset', b: 100, c: 100, s: 100 },
                    { label: 'Crisp', b: 104, c: 112, s: 108 },
                    { label: 'Warm', b: 106, c: 102, s: 120 },
                    { label: 'B&W', b: 102, c: 115, s: 0 },
                  ].map((p) => (
                    <button
                      key={p.label}
                      onClick={() => { setBrightness(p.b); setContrast(p.c); setSaturate(p.s); }}
                      style={{
                        padding: '4px 9px', borderRadius: 6, border: '1px solid var(--border-panel)',
                        background: '#f8fafc', color: '#424258', fontSize: 11, fontWeight: 600, cursor: 'pointer',
                      }}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>

                {[
                  { label: 'Brightness', val: brightness, set: setBrightness },
                  { label: 'Contrast', val: contrast, set: setContrast },
                  { label: 'Saturation', val: saturate, set: setSaturate },
                ].map((s) => (
                  <div key={s.label}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#424258', marginBottom: 4 }}>
                      <span>{s.label}</span>
                      <span>{s.val}%</span>
                    </div>
                    <input
                      type="range"
                      min="50"
                      max="150"
                      value={s.val}
                      onChange={(e) => s.set(Number(e.target.value))}
                      style={{ width: '100%', accentColor: '#0abab5' }}
                    />
                  </div>
                ))}

                <label style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '10px 12px', borderRadius: 10, border: '1px solid var(--border-panel)',
                  cursor: 'pointer', fontSize: 12.5, fontWeight: 600, color: '#153642',
                }}>
                  <span>Studio Drop Shadow</span>
                  <input
                    type="checkbox"
                    checked={dropShadow}
                    onChange={(e) => setDropShadow(e.target.checked)}
                    style={{ accentColor: '#0abab5', width: 16, height: 16 }}
                  />
                </label>

                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    onClick={() => setRotation((r) => (r + 90) % 360)}
                    style={{
                      flex: 1, padding: '8px', borderRadius: 8, border: '1px solid var(--border-panel)',
                      background: '#ffffff', color: '#153642', fontSize: 12, fontWeight: 600, cursor: 'pointer',
                    }}
                  >
                    Rotate 90° ({rotation}°)
                  </button>
                  <button
                    onClick={() => setFlipH((f) => !f)}
                    style={{
                      flex: 1, padding: '8px', borderRadius: 8,
                      border: flipH ? '2px solid #0abab5' : '1px solid var(--border-panel)',
                      background: flipH ? 'var(--mint-pill)' : '#ffffff',
                      color: '#153642', fontSize: 12, fontWeight: 600, cursor: 'pointer',
                    }}
                  >
                    Flip Horizontal
                  </button>
                </div>

                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: '#153642', marginBottom: 6 }}>Brand Watermark</div>
                  <input
                    type="text"
                    value={watermarkText}
                    onChange={(e) => setWatermarkText(e.target.value)}
                    placeholder="e.g. © YourBrand"
                    style={{
                      width: '100%', padding: '8px 10px', borderRadius: 8,
                      border: '1px solid var(--border-input)', fontSize: 12.5, marginBottom: 8,
                    }}
                  />
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, color: '#6b7280' }}>
                    <span>Opacity</span>
                    <span>{watermarkOpacity}%</span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="100"
                    value={watermarkOpacity}
                    onChange={(e) => setWatermarkOpacity(Number(e.target.value))}
                    style={{ width: '100%', accentColor: '#0abab5' }}
                  />
                </div>
              </>
            )}

            {activeTab === 'resize' && (
              <>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#153642' }}>Quick Templates</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                  {[
                    { label: 'Amazon Ready', bg: BG_PRESETS[1], size: RESIZE_PRESETS[1] },
                    { label: 'IG Story', bg: BG_PRESETS[6], size: RESIZE_PRESETS[3] },
                    { label: 'Passport White', bg: BG_PRESETS[1], size: RESIZE_PRESETS[2] },
                    { label: 'Transparent', bg: BG_PRESETS[0], size: RESIZE_PRESETS[0] },
                  ].map((tpl) => (
                    <button
                      key={tpl.label}
                      onClick={() => { setBgPreset(tpl.bg); setResizePreset(tpl.size); }}
                      style={{
                        padding: '7px 8px', borderRadius: 8, border: '1px solid var(--mint-border)',
                        background: 'var(--mint-bg)', color: '#0abab5', fontSize: 11.5, fontWeight: 600, cursor: 'pointer',
                      }}
                    >
                      {tpl.label}
                    </button>
                  ))}
                </div>

                <div style={{ fontSize: 13, fontWeight: 600, color: '#153642' }}>AI Upscaler</div>
                <div style={{ display: 'flex', gap: 6 }}>
                  {[1, 2].map((f) => (
                    <button
                      key={f}
                      onClick={() => setUpscaleFactor(f)}
                      style={{
                        flex: 1, padding: '7px', borderRadius: 8, cursor: 'pointer',
                        border: upscaleFactor === f ? '2px solid #0abab5' : '1px solid var(--border-panel)',
                        background: upscaleFactor === f ? 'var(--mint-pill)' : '#ffffff',
                        fontSize: 12, fontWeight: 700, color: '#153642',
                      }}
                    >
                      {f}x {f === 2 ? 'HD Upscale' : 'Standard'}
                    </button>
                  ))}
                </div>

                <div style={{ fontSize: 13, fontWeight: 600, color: '#153642' }}>Canvas Size</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {RESIZE_PRESETS.map((rp) => (
                    <button
                      key={rp.id}
                      onClick={() => setResizePreset(rp)}
                      style={{
                        textAlign: 'left', padding: '9px 12px', borderRadius: 8, cursor: 'pointer',
                        border: resizePreset.id === rp.id ? '2px solid #0abab5' : '1px solid var(--border-panel)',
                        background: resizePreset.id === rp.id ? 'var(--mint-bg)' : '#ffffff',
                        fontSize: 12.5, fontWeight: 500, color: '#333',
                      }}
                    >
                      {rp.label}
                    </button>
                  ))}
                </div>

                <div style={{ fontSize: 13, fontWeight: 600, color: '#153642' }}>Custom Dimensions (px)</div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <input
                    type="number"
                    placeholder="Width"
                    value={customWidth}
                    onChange={(e) => setCustomWidth(e.target.value)}
                    style={{ width: '50%', padding: '7px 8px', borderRadius: 8, border: '1px solid var(--border-input)', fontSize: 12 }}
                  />
                  <input
                    type="number"
                    placeholder="Height"
                    value={customHeight}
                    onChange={(e) => setCustomHeight(e.target.value)}
                    style={{ width: '50%', padding: '7px 8px', borderRadius: 8, border: '1px solid var(--border-input)', fontSize: 12 }}
                  />
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#424258', marginBottom: 4 }}>
                    <span>Export Quality</span>
                    <span>{exportQuality}%</span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="100"
                    value={exportQuality}
                    onChange={(e) => setExportQuality(Number(e.target.value))}
                    style={{ width: '100%', accentColor: '#0abab5' }}
                  />
                </div>

                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: '#153642', marginBottom: 6 }}>Export Format</div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    {['png', 'jpg', 'webp'].map((fmt) => (
                      <button
                        key={fmt}
                        onClick={() => setExportFormat(fmt)}
                        style={{
                          flex: 1, padding: '8px', borderRadius: 8, cursor: 'pointer',
                          border: exportFormat === fmt ? '2px solid #0abab5' : '1px solid var(--border-panel)',
                          background: exportFormat === fmt ? 'var(--mint-pill)' : '#ffffff',
                          fontSize: 12, fontWeight: 700, textTransform: 'uppercase', color: '#153642',
                        }}
                      >
                        {fmt}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {activeTab === 'rename' && (
              <>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#153642' }}>Batch Rename Pattern</div>
                <input
                  type="text"
                  value={renamePrefix}
                  onChange={(e) => setRenamePrefix(e.target.value)}
                  placeholder="Prefix..."
                  style={{
                    padding: '9px 12px', borderRadius: 8, border: '1px solid var(--border-input)',
                    fontSize: 13, outline: 'none',
                  }}
                />
                <div style={{ fontSize: 12, color: '#6b7280', background: '#f8fafc', padding: 10, borderRadius: 8 }}>
                  Preview: <strong>{renamePrefix}-1.{exportFormat}</strong>
                </div>
              </>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
