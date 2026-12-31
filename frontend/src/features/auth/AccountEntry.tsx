import { useState, type FormEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { registrationEnabled } from '../../app/registration';
import { useSession } from '../../app/SessionProvider';
import type { Tokens } from '../../app/session';
import { ApiError, http } from '../../api/http';
import { messages, type Language } from '../../ui/messages';
import { ownedAnswers, trialAnswers } from '../trial/Placement';

export function AccountEntry({ lang }: { lang: Language }) {
  const location = useLocation(),
    register = location.pathname === '/register',
    m = messages[lang];
  const { signIn } = useSession(),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false);
  const placement =
    register && !!location.state?.placement && !!sessionStorage.getItem(trialAnswers);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const data = new FormData(e.currentTarget),
      answers = placement && data.has('carry') ? sessionStorage.getItem(trialAnswers) : null;
    const body = {
      email: data.get('email'),
      password: data.get('password'),
      ...(register
        ? {
            displayName: data.get('displayName'),
            language: lang,
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
            fromTrial: !!location.state?.fromTrial,
          }
        : {}),
    };
    setError('');
    setBusy(true);
    try {
      await signIn(
        (signal) =>
          http<Tokens>(register ? '/auth/register' : '/auth/login', {
            method: 'POST',
            body,
            signal,
          }),
        (me) => {
          sessionStorage.removeItem(trialAnswers);
          if (answers)
            sessionStorage.setItem(
              ownedAnswers,
              JSON.stringify({ owner: me.id, body: JSON.parse(answers) }),
            );
        },
      );
    } catch (e) {
      setError(
        e instanceof ApiError && e.code === 'ACCOUNT_DISABLED'
          ? m.errorAccountDisabled
          : e instanceof Error
            ? e.message
            : m.stateErrorTitle,
      );
    } finally {
      setBusy(false);
    }
  }
  if (register && !registrationEnabled)
    return (
      <>
        <p role="status">{m.registrationClosed}</p>
        <nav>
          <Link to={'/login' + location.search}>{m.actionSignIn}</Link>
        </nav>
      </>
    );
  return (
    <>
      {location.state?.reset === 'done' && <p role="status">{m.resetDone}</p>}
      <form onSubmit={submit}>
        <fieldset disabled={busy}>
          {register && (
            <label>
              {m.name}
              <input name="displayName" autoComplete="name" required />
            </label>
          )}
          <label>
            Email
            <input name="email" type="email" autoComplete="email" required />
          </label>
          <label>
            {m.password}
            <input
              name="password"
              type="password"
              autoComplete={register ? 'new-password' : 'current-password'}
              minLength={register ? 8 : undefined}
              required
            />
          </label>
          {placement && (
            <label>
              <input type="checkbox" name="carry" />
              {m.carry}
            </label>
          )}
          <button type="submit">{register ? m.actionRegister : m.actionSignIn}</button>
        </fieldset>
      </form>
      {busy && <p role="status">{m.submitting}</p>}
      {error && <p role="alert">{error}</p>}
      <nav>
        {registrationEnabled && (
          <Link to={(register ? '/login' : '/register') + location.search} state={location.state}>
            {register ? m.actionSignIn : m.actionRegister}
          </Link>
        )}
        {!register && <Link to="/forgot-password">{m.authForgotPasswordTitle}</Link>}
      </nav>
    </>
  );
}
