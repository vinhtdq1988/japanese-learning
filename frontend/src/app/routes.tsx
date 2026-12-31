import { useEffect } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { useSession } from './SessionProvider';
import { registrationEnabled } from './registration';
import { messages } from '../ui/messages';
import { RequestState } from '../ui/RequestState';
import { TrialLesson } from '../features/trial/TrialLesson';
import { Placement } from '../features/trial/Placement';
import { Recovery } from '../features/auth/Recovery';
import { AccountEntry } from '../features/auth/AccountEntry';
import { Lesson } from '../features/learning/Lesson';
import { Onboarding } from '../features/learning/Onboarding';
import { Today } from '../features/learning/Today';
import { Path as LearningPath } from '../features/learning/Path';
import { AdjustPath } from '../features/learning/AdjustPath';
import { Progress } from '../features/learning/Progress';
import { Profile } from '../features/learning/Profile';

const titles = {
  '/': 'appTitle',
  '/trial': 'trialTitle',
  '/trial/lesson': 'lesson',
  '/trial/finished': 'trialFinishedHeading',
  '/trial/placement': 'placementTitle',
  '/trial/account-required': 'trialAccountRequiredTitle',
  '/login': 'actionSignIn',
  '/register': 'actionRegister',
  '/forgot-password': 'authForgotPasswordTitle',
  '/reset-password': 'authResetTitle',
  '/restore-account': 'restoreTitle',
  '/onboarding': 'onboardingTitle',
  '/placement': 'placementTitle',
  '/today': 'navToday',
  '/lesson': 'lesson',
  '/path': 'navPath',
  '/path/adjust': 'planAdjustTitle',
  '/progress': 'navProgress',
  '/profile': 'navProfile',
} as const;
type Path = keyof typeof titles;
const protectedPaths = new Set([
  '/today',
  '/lesson',
  '/path',
  '/path/adjust',
  '/progress',
  '/profile',
  '/onboarding',
  '/placement',
]);
const fromPaths = new Set(['/login', '/register', '/onboarding', '/placement', '/restore-account']);
const validItem = (value: string | null) =>
  !!value && /^[\da-f]{8}-[\da-f]{4}-[1-8][\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i.test(value);
function safeFrom(value: string): boolean {
  const [path, query] = value.split('?');
  if (!protectedPaths.has(path) || value.includes('#') || value.split('?').length > 2) return false;
  if (path !== '/lesson') return query === undefined;
  const params = new URLSearchParams(query);
  return params.size === 1 && validItem(params.get('item'));
}
const withFrom = (path: Path, from: string | null) =>
  from ? path + '?from=' + encodeURIComponent(from) : path;

export function AppRoutes() {
  const { pathname, search, key } = useLocation();
  const session = useSession();
  const lang =
    session.me?.profile.language ??
    (sessionStorage.getItem('jl.web.language') === 'en' ? 'en' : 'vi');
  const m = messages[lang];
  useEffect(() => {
    document.documentElement.lang = lang;
    sessionStorage.setItem('jl.web.language', lang);
  }, [lang]);
  const query = new URLSearchParams(search);
  const from = query.get('from');
  const current = pathname + search;
  const active = session.status === 'active';
  const back = (
    <Link to={active && session.me?.learningSource === 'class' ? '/profile' : '/'}>
      {m.actionBack}
    </Link>
  );
  const invalid = (
    <main>
      <p role="alert">{m.errorNotFound}</p>
      {back}
    </main>
  );
  if (session.status === 'checking')
    return (
      <main>
        <RequestState language={lang} state="loading" />
      </main>
    );
  if (session.status === 'error')
    return (
      <main>
        <RequestState language={lang} state="error" retry={session.verify} />
      </main>
    );
  if (session.status === 'disabled')
    return (
      <main>
        <p role="alert">{m.errorAccountDisabled}</p>
        <button onClick={() => void session.logout()}>{m.actionBack}</button>
      </main>
    );
  if (!Object.hasOwn(titles, pathname)) return invalid;
  const path = pathname as Path;
  let allowed: string | undefined;
  if (fromPaths.has(path)) allowed = 'from';
  if (path === '/lesson') allowed = 'item';
  if (path === '/reset-password') allowed = 'token';
  if (path === '/trial/account-required') allowed = 'feature';
  if (
    [...query.keys()].some((k) => k !== allowed) ||
    query.size > 1 ||
    (from !== null && !safeFrom(from))
  )
    return invalid;
  if (path === '/lesson' && !validItem(query.get('item'))) return invalid;
  if (path === '/reset-password' && !query.get('token')?.trim()) return invalid;
  if (
    path === '/trial/account-required' &&
    !['path', 'today', 'review', 'progress'].includes(query.get('feature') ?? '')
  )
    return invalid;

  const protectedRoute = protectedPaths.has(path);
  if (session.status === 'pending' && path !== '/restore-account')
    return (
      <Navigate
        replace
        to={withFrom('/restore-account', from ?? (protectedRoute ? current : null))}
      />
    );
  if (!active && session.status !== 'pending' && (protectedRoute || path === '/restore-account'))
    return <Navigate replace to={withFrom('/login', from ?? (protectedRoute ? current : null))} />;
  if (active) {
    if (
      [
        '/',
        '/login',
        '/register',
        '/forgot-password',
        '/restore-account',
        '/trial/account-required',
        '/trial/placement',
      ].includes(path)
    )
      return <Navigate replace to={from ?? '/today'} />;
    if (protectedRoute && path !== '/profile') {
      if (session.me?.learningSource !== 'personal')
        return (
          <main>
            <p>{m.classNotice}</p>
            {back}
          </main>
        );
      if (
        session.me.profile.onboardingState !== 'completed' &&
        path !== '/onboarding' &&
        path !== '/placement'
      )
        return <Navigate replace to={withFrom('/onboarding', current)} />;
      if (
        session.me.profile.onboardingState === 'completed' &&
        (path === '/onboarding' || path === '/placement')
      )
        return (
          <Navigate
            replace
            to={from === '/onboarding' || from === '/placement' ? '/today' : (from ?? '/today')}
          />
        );
    }
  }
  let screen;
  if (path === '/trial/placement') screen = <Placement lang={lang} />;
  else if (path.startsWith('/trial')) screen = <TrialLesson lang={lang} />;
  else if (path === '/login' || path === '/register') screen = <AccountEntry lang={lang} />;
  else if (['/reset-password', '/forgot-password', '/restore-account'].includes(path))
    screen = <Recovery lang={lang} />;
  else if (path === '/lesson') screen = <Lesson item={query.get('item')!} lang={lang} />;
  else if (path === '/onboarding' || path === '/placement')
    screen = <Onboarding lang={lang} from={from} placement={path === '/placement'} />;
  else if (path === '/today') screen = <Today lang={lang} />;
  else if (path === '/path') screen = <LearningPath lang={lang} />;
  else if (path === '/path/adjust') screen = <AdjustPath lang={lang} />;
  else if (path === '/progress') screen = <Progress lang={lang} />;
  else if (path === '/profile') screen = <Profile lang={lang} />;
  if (screen)
    return (
      <main key={path === '/lesson' || path === '/today' ? key + current : current}>
        {active && protectedRoute && (
          <nav className="app-nav" aria-label={m.studyNavigation}>
            {(['/today', '/path', '/progress', '/profile'] as const)
              .filter((link) => session.me?.learningSource === 'personal' || link === '/profile')
              .map((link) => (
                <Link key={link} to={link} aria-current={link === path ? 'page' : undefined}>
                  {m[titles[link]]}
                </Link>
              ))}
          </nav>
        )}
        <h1
          className={
            path === '/lesson' || path === '/trial/lesson' ? 'lesson-page-heading' : undefined
          }
        >
          {m[titles[path]]}
        </h1>
        {screen}
      </main>
    );
  const links: Path[] = path === '/' ? ['/trial', '/login', '/register'] : [];
  return (
    <main>
      <h1>{m[titles[path]]}</h1>
      <nav className="entry-actions">
        {links
          .filter((link) => link !== path && (link !== '/register' || registrationEnabled))
          .map((link) => (
            <Link
              key={link}
              className={link === '/trial' ? 'button-primary' : 'button-secondary'}
              to={withFrom(link, fromPaths.has(link) ? from : null)}
            >
              {m[titles[link]]}
            </Link>
          ))}
      </nav>
    </main>
  );
}
