import { useState, useEffect } from 'react';
import { 
  collectFingerprint, 
  type FingerprintData 
} from '../utils/fingerprint';
import { 
  Fingerprint, Cpu, Monitor, Globe, ShieldAlert, ShieldCheck, 
  Layers, Volume2, Copy, Check, RefreshCw, Database, 
  Lock, Eye, HelpCircle
} from 'lucide-react';

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [loadingStep, setLoadingStep] = useState(0);
  const [data, setData] = useState<FingerprintData | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [showTooltip, setShowTooltip] = useState<string | null>(null);

  const loadingTexts = [
    'Initializing telemetry probes...',
    'Rendering hidden Canvas matrices...',
    'Querying WebGL GPU vector pipelines...',
    'Synthesizing offline audio context waveforms...',
    'Scanning system font registry...',
    'Computing unique SHA-256 identities...'
  ];

  const performScan = async () => {
    setLoading(true);
    setLoadingStep(0);
    
    // Simulate loading steps for visual telemetry effect
    for (let i = 0; i < loadingTexts.length; i++) {
      setLoadingStep(i);
      await new Promise(r => setTimeout(r, 400));
    }

    try {
      const result = await collectFingerprint();
      setData(result);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    performScan();
  }, []);

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  const calculatePrivacyScore = (fp: FingerprintData) => {
    let score = 95; // Base score
    if (!fp.cookieEnabled) score -= 10;
    if (!fp.localStorageAvailable) score -= 5;
    if (fp.doNotTrack !== '1') score -= 15;
    if (fp.canvasHash !== 'not_supported') score -= 20;
    if (fp.audioHash !== 'not_supported') score -= 15;
    if (fp.webglHash !== 'not_supported') score -= 10;
    return Math.max(score, 15);
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="scanline"></div>
        <div className="loading-spinner-outer">
          <div className="loading-spinner">
            <Fingerprint size={48} />
          </div>
          <div className="loading-glow-ring"></div>
        </div>
        
        <h2 className="loading-title">
          [ SCANNING DEVICE ]
        </h2>
        
        <div className="loading-bar">
          <div 
            className="loading-bar-progress"
            style={{ width: `${((loadingStep + 1) / loadingTexts.length) * 100}%` }}
          ></div>
        </div>
        
        <p className="loading-step-text">
          {loadingTexts[loadingStep]}
        </p>
      </div>
    );
  }

  if (!data) return null;

  const privacyScore = calculatePrivacyScore(data);
  const isHighlyUnique = data.fonts.length > 5 && data.canvasHash !== 'not_supported';

  return (
    <div className="container">
      <div className="scanline"></div>
      
      {/* HEADER SECTION */}
      <header className="app-header">
        <div>
          <div className="header-meta">
            <span className="telemetry-dot"></span>
            <span className="telemetry-tag">Telemetry Analyzer</span>
          </div>
          <h1 className="app-title">FingerprintID</h1>
          <p className="app-subtitle">
            See how unique your browser profile is and what tracking telemetry you expose.
          </p>
        </div>
        <button onClick={performScan} className="btn-refresh">
          <RefreshCw size={16} />
          RE-SCAN SYSTEM
        </button>
      </header>

      {/* OVERVIEW SECTION */}
      <section className="overview-grid">
        
        {/* HASH CARD */}
        <div className="glass-card">
          <div className="card-header-row">
            <div className="card-icon-wrapper bg-cyan">
              <Fingerprint size={24} />
            </div>
            <div>
              <h3 className="card-title">System Fingerprint Hash</h3>
              <p className="card-subtitle">SHA-256 hash of combined telemetry attributes</p>
            </div>
          </div>
          
          <div className="hash-code-block">
            <span className="hash-code-text">{data.combinedHash}</span>
            <button 
              onClick={() => copyToClipboard(data.combinedHash, 'combined')}
              className="btn-copy"
              title="Copy hash"
            >
              {copied === 'combined' ? <Check size={16} className="text-green" /> : <Copy size={16} />}
            </button>
          </div>
          
          <div className="hash-meta-row">
            <div>
              Platform: <span className="hash-meta-value">{data.platform}</span>
            </div>
            <div>
              Timezone: <span className="hash-meta-value">{data.timezone}</span>
            </div>
            <div>
              Entropy Points: <span className="hash-meta-value text-primary-color">23 metrics</span>
            </div>
          </div>
        </div>

        {/* SCORE CARD */}
        <div className="glass-card score-card">
          <h3 className="score-title">Anonymity score</h3>
          
          <div className="score-meter-container">
            <svg width="128" height="128" viewBox="0 0 128 128">
              <circle
                strokeWidth="6"
                stroke="rgba(255,255,255,0.03)"
                fill="transparent"
                r="50"
                cx="64"
                cy="64"
              />
              <circle
                className="progress-ring__circle"
                strokeWidth="6"
                strokeDasharray={`${2 * Math.PI * 50}`}
                strokeDashoffset={`${2 * Math.PI * 50 * (1 - privacyScore / 100)}`}
                strokeLinecap="round"
                stroke="url(#gradient)"
                fill="transparent"
                r="50"
                cx="64"
                cy="64"
              />
              <defs>
                <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#38bdf8" />
                  <stop offset="100%" stopColor="#a855f7" />
                </linearGradient>
              </defs>
            </svg>
            <div className="score-text-absolute">
              {privacyScore}%
            </div>
          </div>

          <div className={`badge-pill ${isHighlyUnique ? 'warning' : 'success'}`}>
            {isHighlyUnique ? (
              <>
                <ShieldAlert size={14} />
                <span>Highly Trackable</span>
              </>
            ) : (
              <>
                <ShieldCheck size={14} />
                <span>Secured/Generic</span>
              </>
            )}
          </div>
          <p className="score-description">
            {isHighlyUnique 
              ? "Your unique hardware combination renders you distinguishable from 99.8% of users."
              : "Your settings blend into generic user agents, reducing individual tracking profiles."
            }
          </p>
        </div>
      </section>

      {/* CORE TELEMETRY METRICS SECTION */}
      <section className="main-grid">
        
        {/* HARDWARE */}
        <div className="glass-card">
          <div className="card-header-row">
            <div className="card-icon-wrapper bg-purple">
              <Cpu size={20} />
            </div>
            <h3 className="card-title">Hardware Profiling</h3>
          </div>
          
          <div className="stat-list">
            <div className="stat-row">
              <span className="stat-label">CPU Cores:</span>
              <span className="stat-value">{data.hardwareConcurrency} Cores</span>
            </div>
            <div className="stat-row">
              <span className="stat-label">Device RAM:</span>
              <span className="stat-value">
                {typeof data.deviceMemory === 'number' ? `${data.deviceMemory} GB` : 'Hidden'}
              </span>
            </div>
            <div className="border-divider"></div>
            <div className="flex-column-gap">
              <span className="stat-label text-xs">GPU Vendor:</span>
              <span className="stat-value-long" title={data.webglInfo.vendor}>{data.webglInfo.vendor}</span>
            </div>
            <div className="flex-column-gap">
              <span className="stat-label text-xs">GPU Renderer:</span>
              <span className="stat-value-long text-primary-color" title={data.webglInfo.renderer}>{data.webglInfo.renderer}</span>
            </div>
            <div className="border-divider"></div>
            <div className="flex-column-gap">
              <span className="stat-label text-xs">WebGL Hash:</span>
              <span className="stat-value-sub text-secondary-color break-all">{data.webglHash}</span>
            </div>
          </div>
        </div>

        {/* SCREEN & DISPLAY */}
        <div className="glass-card">
          <div className="card-header-row">
            <div className="card-icon-wrapper bg-cyan">
              <Monitor size={20} />
            </div>
            <h3 className="card-title">Screen & Display</h3>
          </div>
          
          <div className="stat-list">
            <div className="stat-row">
              <span className="stat-label">Physical Size:</span>
              <span className="stat-value">{data.screenResolution}</span>
            </div>
            <div className="stat-row">
              <span className="stat-label">Available Frame:</span>
              <span className="stat-value">{data.availableResolution}</span>
            </div>
            <div className="stat-row">
              <span className="stat-label">Pixel Ratio:</span>
              <span className="stat-value">{data.devicePixelRatio}x</span>
            </div>
            <div className="stat-row">
              <span className="stat-label">Color Depth:</span>
              <span className="stat-value">{data.colorDepth}-bit</span>
            </div>
            <div className="border-divider"></div>
            <div className="stat-row">
              <span className="stat-label">Touch Support:</span>
              <span className="stat-value">{data.touchSupport.touchEvent ? 'Yes' : 'No'}</span>
            </div>
            <div className="stat-row">
              <span className="stat-label">Max Touch Points:</span>
              <span className="stat-value">{data.touchSupport.maxTouchPoints}</span>
            </div>
          </div>
        </div>

        {/* LOCALE & CAPABILITIES */}
        <div className="glass-card">
          <div className="card-header-row">
            <div className="card-icon-wrapper bg-emerald">
              <Globe size={20} />
            </div>
            <h3 className="card-title">Locale & Capabilities</h3>
          </div>
          
          <div className="stat-list">
            <div className="stat-row">
              <span className="stat-label">Language:</span>
              <span className="stat-value">{data.language}</span>
            </div>
            <div className="flex-column-gap">
              <span className="stat-label text-xs">Accept Languages:</span>
              <span className="stat-value-sub truncate">{data.languages.join(', ')}</span>
            </div>
            <div className="border-divider"></div>
            <div className="stat-row">
              <span className="stat-label">Cookies Enabled:</span>
              <span className="stat-value">{data.cookieEnabled ? 'Yes' : 'No'}</span>
            </div>
            <div className="stat-row">
              <span className="stat-label">LocalStorage:</span>
              <span className="stat-value">{data.localStorageAvailable ? 'Active' : 'Disabled'}</span>
            </div>
            <div className="stat-row">
              <span className="stat-label">IndexedDB:</span>
              <span className="stat-value">{data.indexedDbAvailable ? 'Active' : 'Disabled'}</span>
            </div>
            <div className="border-divider"></div>
            <div className="stat-row">
              <span className="stat-label">DNT Header:</span>
              <span className={`stat-value ${data.doNotTrack === '1' ? 'text-green' : ''}`}>
                {data.doNotTrack === '1' ? 'ON (DNT Enabled)' : 'OFF'}
              </span>
            </div>
          </div>
        </div>

      </section>

      {/* COMPLEX RENDERING SIGNATURES */}
      <section className="entropy-grid">
        
        {/* CANVAS & AUDIO */}
        <div className="glass-card">
          <div className="card-header-between">
            <div className="card-header-title-group">
              <div className="card-icon-wrapper bg-pink">
                <Layers size={20} />
              </div>
              <h3 className="card-title">Canvas Rendering Entropy</h3>
            </div>
            <button 
              onClick={() => setShowTooltip(showTooltip === 'canvas' ? null : 'canvas')}
              className="btn-info"
            >
              <HelpCircle size={20} />
            </button>
          </div>
          
          {showTooltip === 'canvas' && (
            <div className="explanation-tooltip">
              <strong>How it works:</strong> The browser renders a complex overlay of text, geometric shapes, and gradients to a hidden buffer. GPUs and text rasterization engines draw fonts slightly differently. Hashing this rendering creates a signature that uniquely identifies your graphic chip and hardware renderer.
            </div>
          )}

          <div className="stat-list">
            <div className="stat-row">
              <span className="stat-label">Canvas Status:</span>
              <span className={`stat-value ${data.canvasHash !== 'not_supported' ? 'text-green' : 'text-rose'}`}>
                {data.canvasHash !== 'not_supported' ? 'Generated Locally' : 'Blocked/Unavailable'}
              </span>
            </div>
            <div className="flex-column-gap" style={{ marginTop: '8px' }}>
              <span className="stat-label text-xs">Canvas Cryptographic Hash:</span>
              <span className="entropy-hash-box text-rose break-all">
                {data.canvasHash}
              </span>
            </div>
          </div>

          <div className="border-divider" style={{ margin: '20px 0' }}></div>

          <div className="card-header-between no-border-padding">
            <div className="card-header-title-group">
              <div className="card-icon-wrapper bg-amber">
                <Volume2 size={20} />
              </div>
              <h3 className="card-title">Audio Synthesis Entropy</h3>
            </div>
            <button 
              onClick={() => setShowTooltip(showTooltip === 'audio' ? null : 'audio')}
              className="btn-info"
            >
              <HelpCircle size={20} />
            </button>
          </div>

          {showTooltip === 'audio' && (
            <div className="explanation-tooltip primary">
              <strong>How it works:</strong> Creates an offline sound synthesizer, plays a high-frequency sine tone through a compressor node, and computes a signature from the digital samples. OS-specific audio decoders and floating-point math rounding differences trigger varying sample values.
            </div>
          )}

          <div className="stat-list">
            <div className="stat-row">
              <span className="stat-label">Audio Node State:</span>
              <span className={`stat-value ${data.audioHash !== 'not_supported' ? 'text-green' : 'text-rose'}`}>
                {data.audioHash !== 'not_supported' ? 'Rendered Safely' : 'Blocked/Unavailable'}
              </span>
            </div>
            <div className="flex-column-gap" style={{ marginTop: '8px' }}>
              <span className="stat-label text-xs">Audio Synth Hash:</span>
              <span className="entropy-hash-box text-primary-color break-all">
                {data.audioHash}
              </span>
            </div>
          </div>
        </div>

        {/* SYSTEM FONTS */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div className="card-header-between">
              <div className="card-header-title-group">
                <div className="card-icon-wrapper bg-emerald">
                  <Database size={20} />
                </div>
                <h3 className="card-title">System Fonts Fingerprint</h3>
              </div>
              <span className="font-count-badge">
                {data.fonts.length} Detected
              </span>
            </div>

            <p className="card-subtitle" style={{ fontSize: '13px', lineHeight: '1.5', marginBottom: '16px' }}>
              By measuring the physical width of test strings using canvas rendering API, we probed for installed system fonts:
            </p>

            <div className="fonts-scroll-container">
              {data.fonts.length > 0 ? (
                data.fonts.map((font, idx) => (
                  <span key={idx} className="font-badge">
                    {font}
                  </span>
                ))
              ) : (
                <span className="text-rose font-mono text-xs">No fonts detected (likely privacy shielding)</span>
              )}
            </div>
          </div>

          <div style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px solid rgba(255,255,255,0.04)', fontSize: '11px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Lock size={14} />
            Fonts are probed locally. No files are queried or uploaded.
          </div>
        </div>
      </section>

      {/* RAW USER AGENT */}
      <section className="glass-card">
        <div className="raw-ua-title">
          <Eye size={16} />
          <span>Raw User Agent String</span>
        </div>
        <div className="raw-ua-box">
          {data.userAgent}
        </div>
      </section>
    </div>
  );
}
