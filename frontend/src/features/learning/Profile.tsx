import { useState, type FormEvent } from 'react';
import { useSession } from '../../app/SessionProvider';
import { RequestState } from '../../ui/RequestState';
import { messages, type Language } from '../../ui/messages';
import { useMutation } from './study';

export function Profile({ lang }: { lang: Language }) {
  const { me, request, logout } = useSession();
  const m = messages[lang];
  const mutation = useMutation(lang);
  const [saved, setSaved] = useState('');
  const profile = me!.profile;
  function submit(
    event: FormEvent<HTMLFormElement>,
    kind: 'profile' | 'email' | 'password' | 'delete',
  ) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const field = (key: string) => String(data.get(key) ?? '');
    setSaved('');
    void mutation.run(async (signal) => {
      if (kind === 'password') {
        if (field('newPassword') !== field('confirmPassword')) {
          mutation.setError(m.mismatch);
          return;
        }
        await request('/me/password', {
          method: 'PUT',
          body: { currentPassword: field('currentPassword'), newPassword: field('newPassword') },
          signal,
        });
        form.reset();
      } else if (kind === 'delete') {
        await request('/account/delete', {
          method: 'POST',
          body: { password: field('password') },
          signal,
        });
        return;
      } else if (kind === 'email') {
        await request('/me', {
          method: 'PATCH',
          body: { email: field('email'), currentPassword: field('currentPassword') },
          signal,
        });
        form.reset();
      } else {
        const values = {
          displayName: field('displayName'),
          language: field('language'),
          timezone: field('timezone'),
          soundEnabled: data.has('soundEnabled'),
          visualEffectsEnabled: data.has('visualEffectsEnabled'),
        };
        const original = {
          ...profile,
          displayName: profile.displayName ?? '',
          timezone: profile.timezone ?? '',
          soundEnabled: profile.soundEnabled ?? true,
          visualEffectsEnabled: profile.visualEffectsEnabled ?? true,
        };
        const body = Object.fromEntries(
          (Object.keys(values) as (keyof typeof values)[])
            .filter((key) => values[key] !== original[key])
            .map((key) => [key, values[key]]),
        );
        if (Object.keys(body).length) await request('/me', { method: 'PATCH', body, signal });
      }
      setSaved(kind);
    });
  }
  return (
    <>
      <p>{me?.email}</p>
      <form onSubmit={(e) => submit(e, 'profile')}>
        <fieldset disabled={mutation.busy}>
          <label>
            {m.name}
            <input
              name="displayName"
              defaultValue={profile.displayName ?? ''}
              required
              maxLength={60}
            />
          </label>
          <label>
            {m.language}
            <select name="language" defaultValue={lang}>
              <option value="vi">Tiếng Việt</option>
              <option value="en">English</option>
            </select>
          </label>
          <label>
            {m.timezone}
            <input
              name="timezone"
              defaultValue={profile.timezone ?? ''}
              placeholder="Asia/Ho_Chi_Minh"
            />
          </label>
          <label>
            <input
              type="checkbox"
              name="soundEnabled"
              defaultChecked={profile.soundEnabled ?? true}
            />
            {m.sound}
          </label>
          <label>
            <input
              type="checkbox"
              name="visualEffectsEnabled"
              defaultChecked={profile.visualEffectsEnabled ?? true}
            />
            {m.effects}
          </label>
          <button data-testid="save-profile">{m.save}</button>
        </fieldset>
      </form>
      <form data-testid="email-form" onSubmit={(e) => submit(e, 'email')}>
        <fieldset disabled={mutation.busy}>
          <legend>{m.changeEmail}</legend>
          <label>
            {m.email}
            <input type="email" name="email" autoComplete="email" required />
          </label>
          <label>
            {m.currentPassword}
            <input
              type="password"
              name="currentPassword"
              autoComplete="current-password"
              required
            />
          </label>
          <button data-testid="save-email">{m.changeEmail}</button>
        </fieldset>
      </form>
      <form data-testid="password-form" onSubmit={(e) => submit(e, 'password')}>
        <fieldset disabled={mutation.busy}>
          <legend>{m.changePassword}</legend>
          <label>
            {m.currentPassword}
            <input
              type="password"
              name="currentPassword"
              autoComplete="current-password"
              required
            />
          </label>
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
            <input type="password" name="confirmPassword" autoComplete="new-password" required />
          </label>
          <button data-testid="save-password">{m.changePassword}</button>
        </fieldset>
      </form>
      <form onSubmit={(e) => submit(e, 'delete')}>
        <fieldset disabled={mutation.busy}>
          <legend>{m.deleteAccount}</legend>
          <label>
            {m.currentPassword}
            <input type="password" name="password" autoComplete="current-password" required />
          </label>
          <button data-testid="delete-account">{m.deleteAccount}</button>
        </fieldset>
      </form>
      <button onClick={() => void logout().catch(() => {})}>{m.actionSignOut}</button>
      {mutation.busy && <RequestState language={lang} state="submitting" />}
      {mutation.error && <p role="alert">{mutation.error}</p>}
      {saved && (
        <p role="status" data-testid={saved + '-saved'}>
          {m.saved}
        </p>
      )}
    </>
  );
}
