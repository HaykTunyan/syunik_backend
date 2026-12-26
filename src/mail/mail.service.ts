import { Injectable, Logger } from '@nestjs/common';

export const MAIL_TIMEOUT_MS = 5_000;
const RESEND_URL = 'https://api.resend.com/emails';

export type SendMailInput = {
  to: string[];
  replyTo?: string;
  subject: string;
  text: string;
};

export type SendMailResult = {
  ok: boolean;
  status?: number;
};

function stripCrlf(value: string): string {
  return value.replace(/[\r\n]+/g, '').trim();
}

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  provider(): 'none' | 'resend' {
    return process.env.MAIL_PROVIDER?.trim().toLowerCase() === 'resend'
      ? 'resend'
      : 'none';
  }

  canSendInquiry(): boolean {
    return (
      this.provider() === 'resend' &&
      Boolean(process.env.RESEND_API_KEY?.trim()) &&
      Boolean(process.env.MAIL_FROM?.trim())
    );
  }

  async sendMail(input: SendMailInput): Promise<SendMailResult> {
    const provider = this.provider();
    if (!this.canSendInquiry()) {
      this.logger.log(provider);
      return { ok: false };
    }

    const from = stripCrlf(process.env.MAIL_FROM ?? '');
    const to = input.to.map(stripCrlf).filter(Boolean);
    const replyTo = input.replyTo ? stripCrlf(input.replyTo) : '';
    const subject = stripCrlf(input.subject);
    if (!from || to.length === 0 || !subject) {
      this.logger.log(provider);
      return { ok: false };
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), MAIL_TIMEOUT_MS);
    try {
      const response = await fetch(RESEND_URL, {
        method: 'POST',
        signal: controller.signal,
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY?.trim() ?? ''}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from,
          to,
          ...(replyTo ? { reply_to: replyTo } : {}),
          subject,
          text: input.text,
        }),
      });
      this.logger.log(`${provider} ${response.status}`);
      return { ok: response.ok, status: response.status };
    } catch {
      this.logger.log(provider);
      return { ok: false };
    } finally {
      clearTimeout(timer);
    }
  }
}
