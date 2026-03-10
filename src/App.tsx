import { useState, useCallback } from 'react';
import { parseColor, type ColorInfo } from './lib/colorUtils';
import chroma from 'chroma-js';

/* ─── Helpers ─────────────────────────────────────── */

function overlayColor(onLight: 'dark' | 'light') {
  return onLight === 'dark' ? 'rgba(0,0,0,0.45)' : 'rgba(255,255,255,0.6)';
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const handle = useCallback(() => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  }, [text]);

  return (
    <button
      onClick={handle}
      className="flex items-center gap-2 w-full text-left bg-transparent border-none outline-none cursor-pointer group"
    >
      <span className="text-[10px] w-8 flex-shrink-0 transition-colors"
        style={{ color: copied ? '#4ade80' : 'var(--ink-muted)' }}>
        {copied ? '✓' : 'copy'}
      </span>
      <span className="text-xs truncate group-hover:opacity-60 transition-opacity" style={{ color: 'var(--ink)' }}>
        {text}
      </span>
    </button>
  );
}

function SwatchChip({ hex }: { hex: string }) {
  const [copied, setCopied] = useState(false);
  const handle = useCallback(() => {
    navigator.clipboard.writeText(hex);
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  }, [hex]);

  const fg = chroma.contrast(hex, '#fff') > chroma.contrast(hex, '#000')
    ? 'rgba(255,255,255,0.65)' : 'rgba(0,0,0,0.3)';

  return (
    <button onClick={handle} title={hex}
      className="flex flex-col justify-end cursor-pointer hover:scale-105 transition-transform"
      style={{
        backgroundColor: hex, width: '100%', aspectRatio: '1/1.7',
        borderRadius: 2, padding: '4px 3px',
        fontSize: 8, color: fg, letterSpacing: '0.03em',
        border: 'none', outline: 'none',
      }}>
      {copied ? '✓' : hex.slice(1)}
    </button>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[10px] uppercase tracking-[0.15em]" style={{ color: 'var(--ink-muted)' }}>
      {children}
    </p>
  );
}

function Row({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between px-4 py-3 bg-white hover:bg-[#F7F5F0] transition-colors border-b border-[var(--border)] last:border-b-0">
      {children}
    </div>
  );
}

/* ─── Left Color Panel (desktop) ─────────────────── */

function ColorPanel({ info }: { info: ColorInfo | null }) {
  const bg = info ? info.hex : 'var(--paper)';
  const overlay = info ? overlayColor(info.onLight) : 'var(--ink-muted)';

  return (
    <div className="color-transition relative flex flex-col justify-between w-full h-52 lg:h-full lg:w-72 xl:w-80 flex-shrink-0"
      style={{ backgroundColor: bg }}>

      {/* Top: logo on desktop */}
      <div className="hidden lg:flex items-baseline gap-2 px-6 pt-6">
        <span className="text-lg" style={{
          fontFamily: "'Fraunces', serif", fontStyle: 'italic', fontWeight: 400,
          color: overlay, letterSpacing: '-0.02em',
        }}>
          DevColors
        </span>
      </div>

      {/* Center: color name */}
      {info && (
        <div className="flex-1 flex items-center justify-center px-6">
          <h2 className="text-center leading-tight"
            style={{
              fontFamily: "'Fraunces', serif", fontWeight: 400,
              fontSize: 'clamp(1.8rem, 4vw, 3rem)',
              color: overlay, letterSpacing: '-0.02em',
            }}>
            {info.name}
          </h2>
        </div>
      )}

      {/* Bottom: scale strip */}
      {info && (
        <div className="flex h-5 flex-shrink-0">
          {[...info.shades.slice().reverse(), info.hex, ...info.tints].map((hex, i) => (
            <div key={i} style={{ flex: 1, backgroundColor: hex }} />
          ))}
        </div>
      )}
    </div>
  );
}

/* ─── Empty State ─────────────────────────────────── */

function EmptyState() {
  const swatches = ['#E8D5C0','#C9B8A8','#B09080','#8C6B55','#6B4C38',
                    '#C0D5E7','#A8C3C9','#80A0B0','#558C9E','#386B84'];
  return (
    <div className="flex flex-col items-center justify-center gap-5 py-20 text-center">
      <div className="flex gap-1.5">
        {swatches.map((c, i) => (
          <div key={i} style={{
            width: 16,
            height: Math.round(24 + Math.sin(i * 0.9) * 7),
            backgroundColor: c, borderRadius: 1, opacity: 0.3,
          }} />
        ))}
      </div>
      <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
        paste any hex, rgb, or hsl value
      </p>
    </div>
  );
}

/* ─── Main content ────────────────────────────────── */

function ColorContent({ info }: { info: ColorInfo }) {
  const passGreen = '#4ade80';
  const passAmber = '#fbbf24';
  const passFail  = '#f87171';

  const contrastColor = (val: string) =>
    parseFloat(val) >= 4.5 ? passGreen : parseFloat(val) >= 3 ? passAmber : passFail;

  const contrastLabel = (val: string) =>
    parseFloat(val) >= 4.5 ? 'AA ✓' : parseFloat(val) >= 3 ? 'AA lg' : 'fail';

  return (
    <div className="flex flex-col gap-8">
      {/* Hex + badges */}
      <div className="flex flex-wrap items-baseline gap-3 pt-1">
        <span className="text-2xl font-medium" style={{ color: 'var(--ink)' }}>
          {info.hex.toUpperCase()}
        </span>
        {info.tailwind && (
          <span className="text-xs px-2 py-0.5 border border-[var(--border)] bg-white rounded-sm"
            style={{ color: 'var(--ink-muted)' }}>
            ≈ {info.tailwind}
          </span>
        )}
      </div>

      {/* Info grid — 1 col mobile, 2 col tablet, 3 col wide */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">

        {/* Values */}
        <div className="flex flex-col gap-2">
          <SectionLabel>Values</SectionLabel>
          <div className="border border-[var(--border)] divide-y divide-[var(--border)]">
            {[info.hex, info.rgb, info.hsl].map(v => (
              <Row key={v}><CopyButton text={v} /></Row>
            ))}
          </div>
        </div>

        {/* Usage */}
        <div className="flex flex-col gap-2">
          <SectionLabel>Usage</SectionLabel>
          <div className="border border-[var(--border)] divide-y divide-[var(--border)]">
            <Row><CopyButton text={info.cssVar} /></Row>
            {info.tailwind && <Row><CopyButton text={`bg-${info.tailwind}`} /></Row>}
            {info.tailwind && <Row><CopyButton text={`text-${info.tailwind}`} /></Row>}
          </div>
        </div>

        {/* Contrast */}
        <div className="flex flex-col gap-2 sm:col-span-2 xl:col-span-1">
          <SectionLabel>Contrast</SectionLabel>
          <div className="border border-[var(--border)] divide-y divide-[var(--border)]">
            {[
              { label: 'on white', value: info.contrastWhite, bg: '#ffffff' },
              { label: 'on black', value: info.contrastBlack, bg: '#1C1917' },
            ].map(({ label, value, bg }) => (
              <div key={label} className="flex items-center justify-between px-4 py-3 bg-white">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border border-[var(--border)] relative flex-shrink-0"
                    style={{ backgroundColor: bg, borderRadius: 1 }}>
                    <div className="absolute inset-1" style={{ backgroundColor: info.hex, borderRadius: 1 }} />
                  </div>
                  <span className="text-xs" style={{ color: 'var(--ink-muted)' }}>{label}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs" style={{ color: 'var(--ink)' }}>{value}:1</span>
                  <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-sm"
                    style={{ backgroundColor: `${contrastColor(value)}22`, color: contrastColor(value) }}>
                    {contrastLabel(value)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Shades + Tints */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="flex flex-col gap-2">
          <SectionLabel>Shades</SectionLabel>
          <div className="grid grid-cols-5 gap-1">
            {info.shades.map((hex, i) => <SwatchChip key={i} hex={hex} />)}
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <SectionLabel>Tints</SectionLabel>
          <div className="grid grid-cols-5 gap-1">
            {info.tints.map((hex, i) => <SwatchChip key={i} hex={hex} />)}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── App ─────────────────────────────────────────── */

export default function App() {
  const [input, setInput] = useState('');
  const [info, setInfo]   = useState<ColorInfo | null>(null);
  const [error, setError] = useState(false);

  const handleChange = useCallback((val: string) => {
    setInput(val);
    if (!val.trim()) { setInfo(null); setError(false); return; }
    const r = parseColor(val);
    if (r) { setInfo(r); setError(false); }
    else   { setError(true); setInfo(null); }
  }, []);

  return (
    /* Full viewport container */
    <div className="flex flex-col lg:flex-row lg:h-screen w-full overflow-hidden"
      style={{ backgroundColor: 'var(--paper)' }}>

      {/* ── Left: color panel (top on mobile/tablet, left on desktop) ── */}
      <ColorPanel info={info} />

      {/* ── Right: scrollable content panel ── */}
      <div className="content-panel flex-1 flex flex-col overflow-y-auto min-h-0">

        {/* Header (hidden on desktop — logo is in color panel) */}
        <header className="flex items-center justify-between px-8 py-5 border-b border-[var(--border)] bg-[var(--paper)] flex-shrink-0">
          {/* Logo — visible on mobile/tablet only */}
          <span className="lg:invisible text-lg" style={{
            fontFamily: "'Fraunces', serif", fontStyle: 'italic',
            fontWeight: 400, color: 'var(--ink)', letterSpacing: '-0.02em',
          }}>
            DevColors
          </span>
          <a href="https://github.com/srmdn/devscolors" target="_blank" rel="noopener noreferrer"
            className="text-xs hover:opacity-60 transition-opacity ml-auto"
            style={{ color: 'var(--ink-muted)' }}>
            github ↗
          </a>
        </header>

        {/* Input */}
        <div className="flex-shrink-0 px-8 py-5 border-b border-[var(--border)] bg-white">
          <div className="flex items-center gap-3">
            <div className="flex-shrink-0 border border-[var(--border)] color-transition"
              style={{
                backgroundColor: info ? info.hex : 'transparent',
                width: 36, height: 36, borderRadius: 2,
              }} />
            <div className="flex-1 flex flex-col gap-1">
              <input
                type="text"
                value={input}
                onChange={e => handleChange(e.target.value)}
                placeholder="#3b82f6  ·  rgb(59,130,246)  ·  hsl(217,91%,60%)"
                className={`w-full bg-transparent outline-none text-xs placeholder:text-[var(--ink-muted)] transition-colors ${error ? 'text-red-400' : ''}`}
                style={{ color: 'var(--ink)' }}
                autoFocus autoComplete="off" spellCheck={false}
              />
              {error && input && (
                <span className="text-[10px]" style={{ color: '#f87171' }}>unrecognized format</span>
              )}
            </div>
          </div>
        </div>

        {/* Content */}
        <main className="flex-1 px-8 py-8">
          {!info  && <EmptyState />}
          {info   && <ColorContent info={info} />}
        </main>

        {/* Footer */}
        <footer className="flex-shrink-0 px-8 py-4 border-t border-[var(--border)] flex items-center justify-between">
          <span className="text-[10px]" style={{ color: 'var(--border)' }}>devcolors</span>
          <a href="https://github.com/srmdn" target="_blank" rel="noopener noreferrer"
            className="text-[10px] hover:opacity-60 transition-opacity"
            style={{ color: 'var(--ink-muted)' }}>
            srmdn
          </a>
        </footer>
      </div>
    </div>
  );
}
