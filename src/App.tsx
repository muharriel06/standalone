import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { StandaloneSite } from '@/components/standalone-site';

const LoginPage = lazy(() => import('@/pages/login'));
const StudyDashboard = lazy(() =>
  import('@/components/study-dashboard').then((module) => ({
    default: module.StudyDashboard,
  }))
);

function RouteFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-black text-zinc-500">
      <p className="font-mono text-xs uppercase tracking-widest">Memuat…</p>
    </div>
  );
}

export default function App() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route path="/" element={<StandaloneSite />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/app" element={<StudyDashboard />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
