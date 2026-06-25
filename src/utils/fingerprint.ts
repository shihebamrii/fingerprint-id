// Browser Fingerprinting Engine

export interface FingerprintData {
  userAgent: string;
  language: string;
  languages: string[];
  colorDepth: number;
  devicePixelRatio: number;
  screenResolution: string;
  availableResolution: string;
  hardwareConcurrency: number;
  deviceMemory: number | string;
  platform: string;
  timezone: string;
  timezoneOffset: number;
  cookieEnabled: boolean;
  localStorageAvailable: boolean;
  sessionStorageAvailable: boolean;
  indexedDbAvailable: boolean;
  doNotTrack: string | null;
  touchSupport: {
    maxTouchPoints: number;
    touchEvent: boolean;
  };
  canvasHash: string;
  webglHash: string;
  webglInfo: {
    vendor: string;
    renderer: string;
    version: string;
    shadingLanguageVersion: string;
  };
  audioHash: string;
  fonts: string[];
  combinedHash: string;
}

// Utility to hash a string to SHA-256 using SubtleCrypto API
export async function sha256(message: string): Promise<string> {
  const msgBuffer = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// 1. Get Canvas Fingerprint
function getCanvasFingerprint(): string {
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 240;
    canvas.height = 60;
    const ctx = canvas.getContext('2d');
    if (!ctx) return 'not_supported';

    // Background styling
    ctx.fillStyle = '#f0f3f6';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Text with different fonts and styling
    ctx.textBaseline = 'top';
    ctx.font = "14px 'Arial', sans-serif";
    ctx.fillStyle = '#f60';
    ctx.fillText('FingerprintID, alpha!', 2, 2);

    ctx.font = "15px 'Segoe UI', sans-serif";
    ctx.fillStyle = '#069';
    ctx.fillText('FingerprintID, beta <canvas>', 4, 17);

    // Add transparency and shadows
    ctx.fillStyle = 'rgba(102, 204, 0, 0.7)';
    ctx.font = '18px Arial';
    ctx.fillText('Secure Browser Check 🚀', 8, 30);

    // Shadow effects
    ctx.shadowOffsetX = 2;
    ctx.shadowOffsetY = 2;
    ctx.shadowBlur = 2;
    ctx.shadowColor = 'rgba(0, 0, 0, 0.4)';
    
    // Draw some shapes
    ctx.fillStyle = '#00F';
    ctx.beginPath();
    ctx.arc(200, 30, 20, 0, Math.PI * 2, true);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#FF0';
    ctx.beginPath();
    ctx.rect(170, 10, 20, 20);
    ctx.closePath();
    ctx.fill();

    return canvas.toDataURL();
  } catch (e) {
    return 'error';
  }
}

// 2. Get WebGL Info and Fingerprint
interface WebGLData {
  hash: string;
  info: {
    vendor: string;
    renderer: string;
    version: string;
    shadingLanguageVersion: string;
  };
}

function getWebGLFingerprint(): WebGLData {
  const defaultResult: WebGLData = {
    hash: 'not_supported',
    info: { vendor: 'unknown', renderer: 'unknown', version: 'unknown', shadingLanguageVersion: 'unknown' }
  };

  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl') as WebGLRenderingContext | null;
    if (!gl) return defaultResult;

    // Get basic parameters
    const vendor = gl.getParameter(gl.VENDOR) || 'unknown';
    const renderer = gl.getParameter(gl.RENDERER) || 'unknown';
    const version = gl.getParameter(gl.VERSION) || 'unknown';
    const shadingLanguageVersion = gl.getParameter(gl.SHADING_LANGUAGE_VERSION) || 'unknown';

    // Attempt to unmask debug renderer info (more specific hardware details)
    let unmaskedVendor = vendor;
    let unmaskedRenderer = renderer;
    const extension = gl.getExtension('WEBGL_debug_renderer_info');
    if (extension) {
      unmaskedVendor = gl.getParameter(extension.UNMASKED_VENDOR_WEBGL) || vendor;
      unmaskedRenderer = gl.getParameter(extension.UNMASKED_RENDERER_WEBGL) || renderer;
    }

    // Draw a simple 3D triangle to get rendering buffer uniqueness
    gl.clearColor(0.0, 0.0, 0.0, 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    const data = `${unmaskedVendor}~${unmaskedRenderer}~${version}~${shadingLanguageVersion}`;

    return {
      hash: data,
      info: {
        vendor: unmaskedVendor,
        renderer: unmaskedRenderer,
        version,
        shadingLanguageVersion
      }
    };
  } catch (e) {
    return defaultResult;
  }
}

// 3. Get Audio Fingerprint
function getAudioFingerprint(): Promise<string> {
  return new Promise((resolve) => {
    try {
      // Use OfflineAudioContext to do synthesis quickly and silently
      const AudioCtx = window.OfflineAudioContext || (window as any).webkitOfflineAudioContext;
      if (!AudioCtx) {
        resolve('not_supported');
        return;
      }

      // Create a context: 1 channel, 44100 Hz sampling, 44100 samples (1 second)
      const context = new AudioCtx(1, 44100, 44100);
      
      // Create oscillator
      const oscillator = context.createOscillator();
      oscillator.type = 'triangle';
      oscillator.frequency.setValueAtTime(10000, 0); // 10kHz tone

      // Create compressor to introduce subtle engine variations
      const compressor = context.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-50, 0);
      compressor.knee.setValueAtTime(40, 0);
      compressor.ratio.setValueAtTime(12, 0);
      compressor.attack.setValueAtTime(0, 0);
      compressor.release.setValueAtTime(0.25, 0);

      // Connect graph
      oscillator.connect(compressor);
      compressor.connect(context.destination);

      // Start and render
      oscillator.start(0);
      
      context.startRendering()
        .then((renderedBuffer) => {
          const channelData = renderedBuffer.getChannelData(0);
          // Sum the channel samples to get a single floating point value
          let sum = 0;
          for (let i = 0; i < channelData.length; i++) {
            sum += Math.abs(channelData[i]);
          }
          resolve(sum.toString());
        })
        .catch(() => {
          resolve('error_rendering');
        });
    } catch (e) {
      resolve('error');
    }
  });
}

// 4. Detect System Fonts
function getInstalledFonts(): string[] {
  const fontList = [
    'Arial', 'Arial Black', 'Calibri', 'Cambria', 'Comic Sans MS', 'Courier',
    'Courier New', 'Georgia', 'Helvetica', 'Impact', 'Monotype Corsiva',
    'MS Gothic', 'MS Outlook', 'MS PGothic', 'MS Sans Serif', 'MS Serif',
    'Palatino Linotype', 'Segoe UI', 'Tahoma', 'Times', 'Times New Roman',
    'Trebuchet MS', 'Verdana', 'Wingdings', 'Zapfino', 'Futura', 'Garamond',
    'Bookman', 'Avant Garde', 'Baskerville', 'Century Gothic', 'Didot'
  ];

  const testString = 'mmmmmmmmmmlli';
  const testSize = '72px';
  const defaultFonts = ['monospace', 'sans-serif', 'serif'];

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return [];

  // Get baseline widths for default fallback fonts
  const baseWidths: Record<string, number> = {};
  defaultFonts.forEach(fallback => {
    ctx.font = `${testSize} ${fallback}`;
    baseWidths[fallback] = ctx.measureText(testString).width;
  });

  const detected: string[] = [];

  fontList.forEach(fontName => {
    // If the width when rendering (font + fallback) is different from the fallback itself,
    // it means the browser did not use the fallback and the font exists on the system.
    let isDifferent = false;
    for (let i = 0; i < defaultFonts.length; i++) {
      const fallback = defaultFonts[i];
      ctx.font = `${testSize} "${fontName}", ${fallback}`;
      const width = ctx.measureText(testString).width;
      if (width !== baseWidths[fallback]) {
        isDifferent = true;
        break;
      }
    }
    if (isDifferent) {
      detected.push(fontName);
    }
  });

  return detected;
}

// Main collector function
export async function collectFingerprint(): Promise<FingerprintData> {
  const ua = navigator.userAgent;
  const lang = navigator.language;
  const langs = [...navigator.languages];
  const depth = screen.colorDepth;
  const dpr = window.devicePixelRatio || 1;
  const resolution = `${screen.width}x${screen.height}`;
  const availResolution = `${screen.availWidth}x${screen.availHeight}`;
  const cores = navigator.hardwareConcurrency || 0;
  const memory = (navigator as any).deviceMemory || 'unknown';
  const platform = navigator.platform || 'unknown';
  
  // Timezone Details
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'unknown';
  const tzOffset = new Date().getTimezoneOffset();

  // Storage tests
  let cookie = navigator.cookieEnabled;
  let local = false;
  let session = false;
  let idb = false;

  try {
    localStorage.setItem('__test__', '1');
    localStorage.removeItem('__test__');
    local = true;
  } catch(e) {}

  try {
    sessionStorage.setItem('__test__', '1');
    sessionStorage.removeItem('__test__');
    session = true;
  } catch(e) {}

  try {
    if (window.indexedDB) idb = true;
  } catch(e) {}

  // DNT check
  const dnt = navigator.doNotTrack || (window as any).doNotTrack || (navigator as any).msDoNotTrack || null;

  // Touch Support
  const maxTouchPoints = navigator.maxTouchPoints || 0;
  const touchEvent = 'ontouchstart' in window;

  // Get complex canvas & webgl vectors
  const canvasRaw = getCanvasFingerprint();
  const canvasHash = await sha256(canvasRaw);

  const webglData = getWebGLFingerprint();
  const webglHash = await sha256(webglData.hash);

  const audioRaw = await getAudioFingerprint();
  const audioHash = await sha256(audioRaw);

  const fonts = getInstalledFonts();

  // Construct combined hash string
  const combined = [
    ua, lang, langs.join(','), depth, dpr, resolution, availResolution,
    cores, memory, platform, tz, tzOffset, cookie, local, session, idb, dnt,
    maxTouchPoints, touchEvent, canvasHash, webglHash, audioHash, fonts.join(',')
  ].join('|');

  const combinedHash = await sha256(combined);

  return {
    userAgent: ua,
    language: lang,
    languages: langs,
    colorDepth: depth,
    devicePixelRatio: dpr,
    screenResolution: resolution,
    availableResolution: availResolution,
    hardwareConcurrency: cores,
    deviceMemory: memory,
    platform,
    timezone: tz,
    timezoneOffset: tzOffset,
    cookieEnabled: cookie,
    localStorageAvailable: local,
    sessionStorageAvailable: session,
    indexedDbAvailable: idb,
    doNotTrack: dnt,
    touchSupport: {
      maxTouchPoints,
      touchEvent
    },
    canvasHash,
    webglHash,
    webglInfo: webglData.info,
    audioHash,
    fonts,
    combinedHash
  };
}
