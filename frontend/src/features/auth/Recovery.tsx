import { useEffect, useState, type FormEvent } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { http, ApiError } from '../../api/http';
import { useSession } from '../../app/SessionProvider';
import { messages, type Language } from '../../ui/messages';

export function Recovery({ lang }: { lang: Language }) {
  const { pathname, search, state } = useLocation(),
    navigate = useNavigate(),
    session = useSession(),
    m = messages[lang];
  const reset = pathname === '/reset-password',
    restore = pathname === '/restore-account';
  const [controller] = useState(() => new AbortController());
  useEffect(() => () => controller.abort(), [controller]);
  const [busy, setBusy] = useState(false),
    [sent, setSent] = useState(false),
    [error, setError] = useState('');
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    setError('');
    const data = new FormData(e.currentTarget);
    if (reset && data.get('newPassword') !== data.get('confirmPassword')) {
      setError(m.mismatch);
      return;
    }
    setBusy(true);
    try {
      if (restore) await session.restore();
      else if (reset) {
        await http('/auth/password-reset/confirm', {
          signal: controller.signal,
          method: 'POST',
          body: {
            token: new URLSearchParams(search).get('token'),
            newPassword: data.get('newPassword'),
          },
        });
        navigate('/login', { replace: true, state: { reset: 'done' } });
      } else {
        await http('/auth/password-reset/request', {
          signal: controller.signal,
          method: 'POST',
          body: { email: data.get('email') },
        });
        setSent(true);
      }
    } catch (e) {
      if (controller.signal.aborted) return;
      if (reset && e instanceof ApiError && e.code === 'RESET_TOKEN_INVALID')
        navigate('/forgot-password', {
          replace: true,
          state: { expired: true },
        });
      else
        setError(
          e instanceof ApiError && e.code === 'ACCOUNT_DELETED'
            ? m.deleted
            : e instanceof Error
              ? e.message
              : m.stateErrorTitle,
        );
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      {state?.expired && <p role="alert">{m.expired}</p>}
      {sent ? (
        <p role="status">{m.emailSent}</p>
      ) : (
        <form onSubmit={submit}>
          <fieldset disabled={busy}>
            {reset ? (
              <>
                <label>
                  {m.newPassword}
                  <input
                    type="password"
                    name="newPassword"
                    autoComplete="new-password"
                    minLength={8}
                    required
                  />
                </label>
                <label>
                  {m.confirmPassword}
                  <input
                    type="password"
                    name="confirmPassword"
                    autoComplete="new-password"
                    required
                  />
                </label>
              </>
            ) : (
              !restore && (
                <label>
                  Email
                  <input type="email" name="email" required />
                </label>
              )
            )}
            <button type="submit" data-testid={restore ? 'restore' : undefined}>
              {restore ? m.restore : reset ? m.authResetTitle : m.sendLink}
            </button>
          </fieldset>
        </form>
      )}
      {error && <p role="alert">{error}</p>}
      {busy && <p role="status">{m.submitting}</p>}
      {restore ? (
        <button onClick={() => void session.logout().catch(() => {})}>{m.actionSignOut}</button>
      ) : (
        <Link to="/login">{m.actionSignIn}</Link>
      )}
    </>
  );
}
