import sgMail from '@sendgrid/mail';
import { env } from '../config/env';

if (env.SENDGRID_API_KEY) {
  sgMail.setApiKey(env.SENDGRID_API_KEY);
}

export const sendEmail = async (to: string, subject: string, text: string) => {
  if (!env.SENDGRID_API_KEY) {
    return { queued: false };
  }
  await sgMail.send({
    to,
    from: 'hello@sponsoros.dev',
    subject,
    text,
  });
  return { queued: true };
};
