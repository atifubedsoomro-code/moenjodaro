import { useCallback, useEffect, useState } from 'react';
import { hushNarration, setMusicPlaying } from './audio/soundEngine';
import { ArchitecturePage } from './components/ArchitecturePage';
import { CityViewport } from './components/CityViewport';
import { HistoryPage } from './components/HistoryPage';
import { MuseumPage } from './components/MuseumPage';
import { TopNav } from './components/TopNav';
import { Lang, RoutePath } from './types/moenjodaro';

const VALID_ROUTES: RoutePath[] = ['/', '/history', '/museum', '/architecture'];

function normalizeRoute(pathname: string): RoutePath {
  const clean = pathname.replace(/\/+$/, '') || '/';
  return VALID_ROUTES.includes(clean as RoutePath) ? (clean as RoutePath) : '/';
}

export default function App() {
  const [route, setRoute] = useState<RoutePath>(() =>
    typeof window !== 'undefined' ? normalizeRoute(window.location.pathname) : '/'
  );
  const [lang, setLang] = useState<Lang>('en');
  const [gateDismissed, setGateDismissed] = useState<boolean>(() =>
    typeof window !== 'undefined' ? normalizeRoute(window.location.pathname) !== '/' : false
  );
  const [pendingFocus, setPendingFocus] = useState<{
    inspectId?: string | null;
    stopIndex?: number | null;
    scan?: boolean;
  } | null>(null);

  useEffect(() => {
    const onPopState = () => {
      const next = normalizeRoute(window.location.pathname);
      setRoute(next);
      if (next !== '/') {
        hushNarration();
        setMusicPlaying(false);
        document.body.classList.remove('pre');
      }
      window.scrollTo(0, 0);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback(
    (next: RoutePath) => {
      if (next !== route && typeof window !== 'undefined') {
        window.history.pushState({}, '', next);
      }
      setRoute(next);
      if (next !== '/') {
        hushNarration();
        setMusicPlaying(false);
        document.body.classList.remove('pre');
      }
      window.scrollTo(0, 0);
    },
    [route]
  );

  const jumpTo3D = useCallback(
    (opts: { inspectId?: string; stopIndex?: number; scan?: boolean }) => {
      setGateDismissed(true);
      setPendingFocus(opts);
      navigate('/');
    },
    [navigate]
  );

  return (
    <div className="min-h-screen bg-[#0b0d13] text-[#f5efe6]">
      <TopNav
        route={route}
        lang={lang}
        onNavigate={navigate}
        onToggleLang={() => setLang((prev) => (prev === 'en' ? 'ur' : 'en'))}
      />

      {route === '/' && (
        <CityViewport
          lang={lang}
          onChangeLang={setLang}
          gateDismissed={gateDismissed}
          onDismissGate={() => setGateDismissed(true)}
          initialFocus={pendingFocus}
          onConsumeInitialFocus={() => setPendingFocus(null)}
        />
      )}

      {route === '/history' && <HistoryPage lang={lang} onJumpTo3D={jumpTo3D} />}

      {route === '/museum' && (
        <MuseumPage
          lang={lang}
          onLocateIn3D={(inspectId) => jumpTo3D({ inspectId })}
        />
      )}

      {route === '/architecture' && <ArchitecturePage lang={lang} onJumpTo3D={jumpTo3D} />}
    </div>
  );
}
