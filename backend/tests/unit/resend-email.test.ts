import { afterEach, describe, expect, it, vi } from 'vitest';
import { createSendEmailJob, type SendEmailJob } from '../../src/jobs/send-email.js';
import { ResendEmailSender } from '../../src/services/email.js';

const from = 'Japanese Learning <no-reply@example.com>';
const to = 'learner@example.com';
const emailSender = new ResendEmailSender('re_test', from);
const worker = createSendEmailJob({
  emailSender,
  config: { APP_BASE_URL: 'https://app.example.com' },
});
const invitation = {
  kind: 'org_invitation',
  to,
  subject: 'Invitation',
  text: 'Join our class',
} as const;

afterEach(() => vi.unstubAllGlobals());

describe('Resend email worker', () => {
  it.each<{ job: SendEmailJob; subject: string; text: string }>([
    {
      job: { kind: 'password_reset', to, token: 'test+token', language: 'en' },
      subject: 'Reset your Japanese Learning password',
      text: 'https://app.example.com/#/reset-password?token=test%2Btoken',
    },
    { job: invitation, subject: invitation.subject, text: invitation.text },
  ])('sends $job.kind using the queue job ID', async ({ job, subject, text }) => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(Response.json({ id: 'resend-id' }));
    vi.stubGlobal('fetch', fetchMock);

    await worker.handler(job, 'job-123');

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, request] = fetchMock.mock.calls[0]!;
    expect(url).toBe('https://api.resend.com/emails');
    expect(request?.method).toBe('POST');
    expect(Object.fromEntries(new Headers(request?.headers))).toEqual({
      authorization: 'Bearer re_test',
      'content-type': 'application/json',
      'idempotency-key': 'job-123',
    });
    expect(JSON.parse(String(request?.body))).toEqual({
      from,
      to,
      subject,
      text: expect.stringContaining(text),
    });
  });

  it('fails the job on an HTTP error without recording the response body', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn<typeof fetch>().mockResolvedValueOnce(new Response(to, { status: 429 })),
    );

    await expect(worker.handler(invitation, 'job-123')).rejects.toThrow(
      /^Resend email request failed \(HTTP 429\)$/,
    );
  });
});
