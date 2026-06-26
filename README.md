# FingerprintID 🛡️🔍

A premium, interactive browser fingerprinting and telemetry analyzer. It generates a unique cryptographic device identifier by probing various hardware and software characteristics of your browser environment.

🔗 **Live Demo:** [https://fingerprint-id-omega.vercel.app](https://fingerprint-id-omega.vercel.app)

This project is built using **React**, **TypeScript**, **Vite**, and custom premium CSS. It features a responsive terminal-inspired cybersecurity dashboard style with smooth micro-animations.

---

## 🌟 Key Features

- **Device Fingerprint Hash**: Computes a custom SHA-256 hash by combining multiple unique browser telemetry signals.
- **Canvas Fingerprinting**: Renders hidden text and geometric forms to capture differences in text rendering engines, antialiasing, and sub-pixel layouts.
- **WebGL & GPU Probe**: Queries the underlying WebGL context to extract GPU vendor, renderer, shading language version, and hardware rendering capabilities.
- **Audio Waveform Synthesis**: Employs the `OfflineAudioContext` to synthesize audio signals and measure subtle differences in mathematical processing across sound card drivers and browsers.
- **System Font Checklist**: Checks for the presence of a wide range of standard and system-specific fonts using a side-channel font measurement technique.
- **System Information & Hardware Details**: Captures screen resolution, available screen space, device pixel ratio, hardware concurrency (CPU cores), approximate device memory, language preferences, and browser storage access.
- **Privacy Score & Uniqueness Rating**: Calculates an interactive privacy index based on the exposed tracking metrics and settings (such as cookies, localStorage, DNT, and canvas exposure).

---

## 🛠️ Tech Stack

- **Framework**: [React](https://react.dev/)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Bundler & Dev Server**: [Vite](https://vitejs.dev/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Linting**: [Oxlint](https://oxc.rs/)

---

## 🚀 Getting Started

### Prerequisites

Make sure you have [Node.js](https://nodejs.org/) installed (v18 or higher recommended) along with `npm` (or `yarn`/`pnpm`).

### Installation

1. Navigate to the project directory:
   ```bash
   cd "technical projects/fingerprint-id"
   ```

2. Install the dependencies:
   ```bash
   npm install
   ```

### Running Locally

To start the development server:
```bash
npm run dev
```

This will run the application locally (typically at `http://localhost:5173/`).

### Building for Production

To compile a production bundle:
```bash
npm run build
```

The output will be generated in the `dist/` directory.

---

## 🔬 How it Works

1. **Telemetry Collection**: When the application loads, it initializes several async probes to collect system data points.
2. **Deterministic Hashing**: The collected properties are converted into a structured text string and passed through a SubtleCrypto SHA-256 hash algorithm to generate the unique ID.
3. **Interactive Telemetry Dashboard**: The UI displays the data points categorized logically (Hardware, Graphics, Audio, Storage, Fonts, etc.) and analyzes how trackable the current configuration is.

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).
