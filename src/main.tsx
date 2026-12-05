import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import { TeacherPortal } from './components/teacher/TeacherPortal';
import './index.css';

const isTeacherPortal = window.location.pathname.replace(/\/+$/, '') === '/guru';

createRoot(document.getElementById('root')!).render(isTeacherPortal ? <TeacherPortal /> : <App />);
