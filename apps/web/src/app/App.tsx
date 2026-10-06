import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { EmptyScreen } from '../components/EmptyScreen';
import { Shell } from '../components/Shell';
import { notFoundScreen, screenForPath, screens } from './navigation';
function ApplicationRoutes() {
  const { pathname } = useLocation();
  return <Shell key={pathname} screen={screenForPath(pathname)}>
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      {Object.values(screens).map((page) => <Route key={page.path} path={page.path} element={<EmptyScreen screen={page} />} />)}
      <Route path="*" element={<EmptyScreen screen={notFoundScreen} />} />
    </Routes>
  </Shell>;
}
export function App() { return <BrowserRouter><ApplicationRoutes /></BrowserRouter>; }
