import { createRoot } from 'react-dom/client';
import { adminPath } from '../shared/paths';
import './globals.css';

const app = createRoot(document.getElementById('app')!);

const page = window.location.pathname === adminPath ? import('./admin') : import('./experience');
void page.then(({ default: Page }) => app.render(<Page />));
