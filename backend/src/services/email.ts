import nodemailer, { type Transporter } from 'nodemailer';

// Giao diện gửi email (R5): nghiệp vụ chỉ biết `EmailSender`, nhà cung cấp cắm qua cấu hình.

export interface EmailMessage {
  to: string;
  subject: string;
  text: string;
  html?: string;
}

export interface EmailSender {
  send(message: EmailMessage, idempotencyKey?: string): Promise<void>;
}

/** Gửi qua SMTP, ví dụ Mailpit khi phát triển. */
export class SmtpEmailSender implements EmailSender {
  private readonly transport: Transporter;

  constructor(
    smtpUrl: string,
    private readonly from = 'Japanese Learning <no-reply@japanese-learning.local>',
  ) {
    this.transport = nodemailer.createTransport(smtpUrl);
  }

  async send(message: EmailMessage): Promise<void> {
    await this.transport.sendMail({ from: this.from, ...message });
  }
}

export class ResendEmailSender implements EmailSender {
  constructor(
    private readonly apiKey: string,
    private readonly from: string,
  ) {}

  async send(message: EmailMessage, idempotencyKey?: string): Promise<void> {
    const headers = new Headers({
      Authorization: `Bearer ${this.apiKey}`,
      'Content-Type': 'application/json',
    });
    if (idempotencyKey) headers.set('Idempotency-Key', idempotencyKey);

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers,
      body: JSON.stringify({ from: this.from, ...message }),
      signal: AbortSignal.timeout(15_000),
    });
    // Nội dung phản hồi lỗi có thể chứa địa chỉ email. Chỉ lưu mã HTTP trong lỗi job.
    await response.body?.cancel();
    if (!response.ok) throw new Error(`Resend email request failed (HTTP ${response.status})`);
  }
}

/** Triển khai trong bộ nhớ cho kiểm thử: giữ thư đã gửi để kiểm tra nội dung (ví dụ liên kết đặt lại). */
export class InMemoryEmailSender implements EmailSender {
  readonly sent: EmailMessage[] = [];

  async send(message: EmailMessage): Promise<void> {
    this.sent.push(message);
  }

  /** Thư gần nhất gửi tới một địa chỉ (không phân biệt hoa thường). */
  lastTo(address: string): EmailMessage | undefined {
    return [...this.sent].reverse().find((m) => m.to.toLowerCase() === address.toLowerCase());
  }

  clear(): void {
    this.sent.length = 0;
  }
}
