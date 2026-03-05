import { useState, useCallback } from 'react';
import { parseColor, type ColorInfo } from './lib/colorUtils';
import chroma from 'chroma-js';

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }, [text]);

  return (
    <button
      onClick={handleCopy}
      style={{ fontFamily: "'JetBrains Mono', monospace" }}
      className="group inline-flex items-center gap-2 text-sm cursor-pointer select-none transition-opacity hover:opacity-70 bg-transparent border-none outline-none w-full text-left"
    >
      <span className="text-[#A8A29E] text-xs w-10 flex-shrink-0">{copied ? '✓' : 'copy'}</span>
      {text}
    </button>
  );
}

function SwatchChip({ hex, label }: { hex: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(hex);
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  }, [hex]);

  const textColor = chroma.contrast(hex, '#ffffff') > chroma.contrast(hex, '#000000')
    ? 'rgba(255,255,255,0.6)'
    : 'rgba(0,0,0,0.35)';

  return (
    <button
      onClick={handleCopy}
      title={hex}
      className="flex flex-col justify-end cursor-pointer transition-transform hover:scale-105"
      style={{
        backgroundColor: hex,
        width: '100%',
        aspectRatio: '1/1.618',
        borderRadius: 2,
        padding: '5px 4px',
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: 9,
        color: textColor,
        letterSpacing: '0.03em',
        border: 'none',
        outline: 'none',
      }}
    >
      {copied ? '✓' : (label ?? hex)}
    </button>
  );
}

function ColorValues({ info }: { info: ColorInfo }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <span className="text-xs uppercase tracking-widest text-[#A8A29E]" style={{ fontFamily: "'JetBrains Mono', monospace" }}>Values</span>
        <div className="flex flex-col border border-[var(--border)] divide-y divide-[var(--border)]">
          {[info.hex, info.rgb, info.hsl].map(v => (
            <div key={v} className="px-3 py-2 bg-white hover:bg-[#F7F5F0] transition-colors">
              <CopyButton text={v} />
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <span className="text-xs uppercase tracking-widest text-[#A8A29E]" style={{ fontFamily: "'JetBrains Mono', monospace" }}>CSS Variable</span>
        <div className="border border-[var(--border)] bg-white px-3 py-2 hover:bg-[#F7F5F0] transition-colors">
          <CopyButton text={info.cssVar} />
        </div>
      </div>

      {info.tailwind && (
        <div className="flex flex-col gap-1">
          <span className="text-xs uppercase tracking-widest text-[#A8A29E]" style={{ fontFamily: "'JetBrains Mono', monospace" }}>Tailwind</span>
          <div className="border border-[var(--border)] bg-white px-3 py-2 hover:bg-[#F7F5F0] transition-colors">
            <CopyButton text={`bg-${info.tailwind}`} />
          </div>
        </div>
      )}

      <div className="flex flex-col gap-1">
        <span className="text-xs uppercase tracking-widest text-[#A8A29E]" style={{ fontFamily: "'JetBrains Mono', monospace" }}>Contrast Ratio</span>
        <div className="border border-[var(--border)] divide-y divide-[var(--border)]">
          {[
            { label: 'on white', value: info.contrastWhite, bg: '#ffffff' },
            { label: 'on black', value: info.contrastBlack, bg: '#1C1917' },
          ].map(({ label, value, bg }) => (
            <div key={label} className="flex items-center justify-between px-3 py-2 bg-white">
              <div className="flex items-center gap-2">
                <div
                  className="w-4 h-4 border border-[var(--border)] flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: bg, borderRadius: 1 }}
                >
                  <div
                    className="w-2 h-2"
                    style={{ backgroundColor: info.hex, borderRadius: 1 }}
                  />
                </div>
                <span className="text-xs text-[#78716C]" style={{ fontFamily: "'JetBrains Mono', monospace" }}>{label}</span>
              </div>
              <span className="text-sm" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
                {value}:1
                <span className="ml-2 text-xs" style={{ color: parseFloat(value) >= 4.5 ? '#4ade80' : parseFloat(value) >= 3 ? '#fbbf24' : '#f87171' }}>
                  {parseFloat(value) >= 4.5 ? 'AA' : parseFloat(value) >= 3 ? 'AA lg' : 'fail'}
                </span>
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function EmptyState() {
  const preview = ['#E8D5C0', '#C9B8A8', '#B09080', '#8C6B55', '#6B4C38',
    '#C0D5E7', '#A8C3C9', '#80A0B0', '#558C9E', '#386B84'];
  return (
    <div className="flex flex-col items-center justify-center text-center gap-4 py-20">
      <div className="flex gap-1.5 mb-2">
        {preview.map((c, i) => (
          <div
            key={i}
            style={{
              width: 18,
              height: Math.round(28 + Math.sin(i * 0.9) * 8),
              backgroundColor: c,
              borderRadius: 1,
              opacity: 0.35,
            }}
          />
        ))}
      </div>
      <p className="text-[#A8A29E] text-sm" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
        paste any hex, rgb, or hsl value above
      </p>
    </div>
  );
}

export default function App() {
  const [input, setInput] = useState('');
  const [info, setInfo] = useState<ColorInfo | null>(null);
  const [error, setError] = useState(false);

  const handleChange = useCallback((val: string) => {
    setInput(val);
    if (!val.trim()) {
      setInfo(null);
      setError(false);
      return;
    }
    const result = parseColor(val);
    if (result) {
      setInfo(result);
      setError(false);
    } else {
      setError(true);
      setInfo(null);
    }
  }, []);

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--paper)' }}>
      {/* Header */}
      <header className="border-b border-[var(--border)] px-6 py-5 flex items-baseline justify-between">
        <div className="flex items-baseline gap-3">
          <h1
            className="text-2xl text-[var(--ink)]"
            style={{ fontFamily: "'Fraunces', serif", fontWeight: 400, fontStyle: 'italic', letterSpacing: '-0.02em' }}
          >
            DevColors
          </h1>
          <span className="text-xs text-[#C0BAB4]" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
            color explorer
          </span>
        </div>
        <a
          href="https://github.com/srmdn/devscolors"
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-[#A8A29E] hover:text-[var(--ink)] transition-colors"
          style={{ fontFamily: "'JetBrains Mono', monospace" }}
        >
          github ↗
        </a>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-10">
        {/* Input */}
        <div className="flex flex-col gap-2 mb-10">
          <label
            htmlFor="color-input"
            className="text-xs uppercase tracking-widest text-[#A8A29E]"
            style={{ fontFamily: "'JetBrains Mono', monospace" }}
          >
            Color Input
          </label>
          <div className="flex items-center gap-3">
            <div
              className="flex-shrink-0 border border-[var(--border)] transition-colors"
              style={{
                backgroundColor: info ? info.hex : 'transparent',
                width: 42,
                height: 42,
                borderRadius: 2,
              }}
            />
            <input
              id="color-input"
              type="text"
              value={input}
              onChange={e => handleChange(e.target.value)}
              placeholder="#3b82f6  ·  rgb(59, 130, 246)  ·  hsl(217, 91%, 60%)"
              className={`w-full bg-white border px-4 py-3 text-sm outline-none transition-colors
                ${error ? 'border-red-300' : 'border-[var(--border)] focus:border-[#A8A29E]'}`}
              style={{
                fontFamily: "'JetBrains Mono', monospace",
                borderRadius: 2,
              }}
              autoFocus
              autoComplete="off"
              spellCheck={false}
            />
          </div>
          {error && input && (
            <span className="text-xs text-red-400" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
              unrecognized color format
            </span>
          )}
        </div>

        {!info && <EmptyState />}

        {info && (
          <div className="flex flex-col gap-10">
            {/* Hero: swatch + name */}
            <div className="flex flex-col sm:flex-row gap-6 items-start">
              <div
                className="w-full sm:w-44 flex-shrink-0 border border-[var(--border)] relative"
                style={{
                  backgroundColor: info.hex,
                  aspectRatio: '1/1.4',
                  borderRadius: 2,
                }}
              >
                <div
                  className="absolute bottom-0 left-0 right-0 px-3 py-2"
                  style={{
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: 10,
                    color: info.onLight === 'dark' ? 'rgba(0,0,0,0.4)' : 'rgba(255,255,255,0.5)',
                    letterSpacing: '0.04em',
                  }}
                >
                  {info.hex.toUpperCase()}
                </div>
              </div>

              <div className="flex flex-col gap-2 pt-1">
                <p className="text-xs uppercase tracking-widest text-[#A8A29E]" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
                  Name
                </p>
                <h2
                  className="text-5xl text-[var(--ink)] leading-none"
                  style={{ fontFamily: "'Fraunces', serif", fontWeight: 300, letterSpacing: '-0.02em' }}
                >
                  {info.name}
                </h2>
                {info.tailwind && (
                  <p className="text-sm text-[#78716C] mt-1" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
                    ≈ {info.tailwind}
                  </p>
                )}
              </div>
            </div>

            {/* Values + Swatches grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
              <ColorValues info={info} />

              <div className="flex flex-col gap-5">
                <div className="flex flex-col gap-2">
                  <span className="text-xs uppercase tracking-widest text-[#A8A29E]" style={{ fontFamily: "'JetBrains Mono', monospace" }}>Shades</span>
                  <div className="grid grid-cols-5 gap-1">
                    {info.shades.map((hex, i) => <SwatchChip key={i} hex={hex} />)}
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <span className="text-xs uppercase tracking-widest text-[#A8A29E]" style={{ fontFamily: "'JetBrains Mono', monospace" }}>Base</span>
                  <SwatchChip hex={info.hex} label={info.hex.toUpperCase()} />
                </div>

                <div className="flex flex-col gap-2">
                  <span className="text-xs uppercase tracking-widest text-[#A8A29E]" style={{ fontFamily: "'JetBrains Mono', monospace" }}>Tints</span>
                  <div className="grid grid-cols-5 gap-1">
                    {info.tints.map((hex, i) => <SwatchChip key={i} hex={hex} />)}
                  </div>
                </div>
              </div>
            </div>

            {/* Full scale strip */}
            <div className="flex flex-col gap-2">
              <span className="text-xs uppercase tracking-widest text-[#A8A29E]" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
                Scale
              </span>
              <div className="flex h-9 border border-[var(--border)] overflow-hidden" style={{ borderRadius: 2 }}>
                {[...info.shades.slice().reverse(), info.hex, ...info.tints].map((hex, i) => (
                  <div key={i} style={{ flex: 1, backgroundColor: hex }} />
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="mt-16 border-t border-[var(--border)] px-6 py-4 flex items-center justify-between">
        <span className="text-xs text-[#C0BAB4]" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
          devcolors
        </span>
        <a
          href="https://github.com/srmdn"
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-[#C0BAB4] hover:text-[var(--ink)] transition-colors"
          style={{ fontFamily: "'JetBrains Mono', monospace" }}
        >
          srmdn
        </a>
      </footer>
    </div>
  );
}
