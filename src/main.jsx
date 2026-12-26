import { StrictMode, Suspense, lazy, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router';
import { MotionConfig } from 'motion/react';
import './index.css';
import Home from './pages/Home.jsx';

const Resume = lazy(() => import('./pages/Resume.jsx')), Post = lazy(() => import('./pages/Post.jsx')), FireLine = lazy(() => import('./pages/FireLine.jsx')), Minecraft = lazy(() => import('./pages/Minecraft.jsx'));
const TITLES = { '/': 'Yandra Sai Shashank', '/resume': 'Resume, Sai Shashank', '/fire-line': 'Fire Line: beat a wildfire planner', '/minecraft': 'Sai Shashank, Minecraft theme' };

function Arrive() {
  const { pathname, hash } = useLocation();
  useEffect(() => { if (TITLES[pathname]) document.title = TITLES[pathname]; const el = pathname === '/' && hash && document.getElementById(hash.slice(1)); if (el) el.scrollIntoView({ behavior: 'instant' }); else if (pathname !== '/minecraft') scrollTo({ top: 0, behavior: 'instant' }); }, [pathname]);
  return null;
}
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <Arrive />
        <Suspense fallback={null}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/resume" element={<Resume />} />
            <Route path="/blog/:id" element={<Post />} />
            <Route path="/fire-line" element={<FireLine />} />
            <Route path="/minecraft" element={<Minecraft />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </MotionConfig>
  </StrictMode>
);
