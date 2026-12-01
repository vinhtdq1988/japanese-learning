import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import { SessionProvider } from './app/SessionProvider';
import { AppRoutes } from './app/routes';
import './ui/styles.css';

createRoot(document.getElementById('root')!).render(
  <HashRouter>
    <SessionProvider>
      <AppRoutes />
    </SessionProvider>
  </HashRouter>,
);
