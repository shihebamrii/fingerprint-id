import Dashboard from './components/Dashboard';

function App() {
  return (
    <div className="min-h-screen text-slate-100 flex flex-col justify-between">
      <Dashboard />
      <footer className="py-6 border-t border-slate-900 bg-slate-950/40 text-center text-xs text-slate-500 font-mono">
        &copy; {new Date().getFullYear()} FingerprintID. Local analysis. Zero tracking cookies.
      </footer>
    </div>
  );
}

export default App;
