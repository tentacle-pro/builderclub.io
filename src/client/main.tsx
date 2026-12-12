import { createRoot } from 'react-dom/client';
import { adminPath, archeryAdminPath, archeryPath } from '../shared/paths';
import './globals.css';
import './archery.css';

const app = createRoot(document.getElementById('app')!);

const path = window.location.pathname;
const page = path === adminPath || path === archeryAdminPath
  ? import('./admin')
  : path === archeryPath ? import('./archery') : import('./experience');
void page.then(({ default: Page }) => app.render(<Page />));
