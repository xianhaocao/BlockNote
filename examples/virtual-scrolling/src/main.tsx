import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import VirtualizedApp from './VirtualizedApp';
import './index.css';

// Simple routing based on hash
const renderApp = () => {
  const root = ReactDOM.createRoot(
    document.getElementById('root') as HTMLElement
  );
  
  const isVirtualized = window.location.hash === '#virtualized';
  
  root.render(
    <React.StrictMode>
      <div>
        <nav style={{ padding: '10px', backgroundColor: '#f0f0f0', marginBottom: '20px' }}>
          <a href="#standard" style={{ marginRight: '10px' }}>Standard Editor</a>
          <a href="#virtualized">Virtualized Editor</a>
        </nav>
        {isVirtualized ? <VirtualizedApp /> : <App />}
      </div>
    </React.StrictMode>
  );
};

// Initial render
renderApp();

// Handle hash changes
window.addEventListener('hashchange', renderApp);