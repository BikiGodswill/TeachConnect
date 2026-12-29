// Builds the HTML + plain-text e-mail for one notification. No external dependencies.
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Logo + name at the top of every e-mail. If the mail app hides images, the name still shows.
const brandHeader = () => {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || '').replace(/\/$/, '');
  const logo = base ? `<img src="${esc(base)}/logo.png" width="32" height="32" alt="" style="vertical-align:middle;margin-right:8px;border-radius:6px;background:#ffffff">` : '';
  return `${logo}<span style="vertical-align:middle">Hut<span style="color:#2bb3a0">ors</span></span>`;
};

export const siteUrl = () => (process.env.NEXT_PUBLIC_SITE_URL || '').replace(/\/$/, '');

// Where the button in the e-mail goes. Only our own known id fields are used, never free text.
export function linkFor(type = '', data = {}) {
  const d = data || {};
  const base = siteUrl();
  if (!base) return null;
  let path = '/dashboard';
  if (d.assignment_id) path = `/learning/assignment/${d.assignment_id}`;
  else if (d.attempt_id) path = `/learning/test/${d.attempt_id}`;
  else if (d.certificate_id) path = `/learning/certificate/${d.certificate_id}`;
  else if (type === 'BOOKING_REQUEST') path = '/teacher/requests';
  else if (type === 'INSTANT_REQUEST') path = '/teacher/instant';
  else if (d.booking_id) path = `/lesson/${d.booking_id}`;
  else if (type === 'ADMIN_NEW_TEACHER' || type === 'ADMIN_VERIFICATION') path = '/admin/verification';
  else if (type === 'ADMIN_DISPUTE') path = '/admin/disputes';
  else if (type === 'ADMIN_WITHDRAWAL') path = '/admin/withdrawals';
  else if (type === 'ADMIN_SAFETY') path = '/admin/safety';
  else if (type === 'ADMIN_SCHOOL') path = '/admin/schools';
  else if (type === 'PROFILE_REMINDER') path = '/teacher/profile';
  else if (type === 'VERIFICATION') path = '/teacher/profile';
  else if (type === 'WITHDRAWAL') path = '/teacher/wallet';
  else if (type === 'NEW_MESSAGE') path = '/dashboard';
  else if (d.job_id) path = '/jobs';
  return base + path;
}

export function renderEmail({ name, subject, body, type, data }) {
  const link = linkFor(type, data);
  const first = esc((name || '').split(' ')[0] || 'there');
  const text = [`Hello ${(name || '').split(' ')[0] || 'there'},`, '', subject, body ? `\n${body}` : '', link ? `\nOpen: ${link}` : '',
    '\n—\nHutors\nYou can switch off non-essential e-mails in your profile settings.'].join('\n');
  const html = `<!doctype html><html><body style="margin:0;background:#f1f6fd;font-family:Arial,Helvetica,sans-serif;color:#0b1a3a">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" style="max-width:520px;background:#ffffff;border-radius:16px;overflow:hidden" cellpadding="0" cellspacing="0">
<tr><td style="background:#0b1a3a;padding:16px 24px;color:#ffffff;font-size:20px;font-weight:bold">${brandHeader()}</td></tr>
<tr><td style="padding:28px 24px">
<p style="margin:0 0 12px;font-size:15px">Hello ${first},</p>
<h1 style="margin:0 0 12px;font-size:20px">${esc(subject)}</h1>
${body ? `<p style="margin:0 0 20px;font-size:15px;line-height:1.5;color:#44506b">${esc(body)}</p>` : ''}
${link ? `<a href="${esc(link)}" style="display:inline-block;background:#2bb3a0;color:#ffffff;text-decoration:none;font-weight:bold;padding:12px 24px;border-radius:999px">Open Hutors</a>` : ''}
</td></tr>
<tr><td style="padding:16px 24px;background:#f8fafc;font-size:12px;color:#7a869f">You receive this because of activity on your Hutors account. You can switch off non-essential e-mails in your profile settings.</td></tr>
</table></td></tr></table></body></html>`;
  return { subject, html, text };
}

// Account e-mails sent by Supabase Auth (confirm e-mail, reset password, ...) through our Send Email hook.
export function renderAuthEmail({ subject, intro, button, link, code, note }) {
  const text = [subject, '', intro, link ? `\n${button}: ${link}` : '', code ? `\nCode: ${code}` : '', note ? `\n${note}` : '', '\n—\nHutors'].join('\n');
  const html = `<!doctype html><html><body style="margin:0;background:#f1f6fd;font-family:Arial,Helvetica,sans-serif;color:#0b1a3a">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" style="max-width:520px;background:#ffffff;border-radius:16px;overflow:hidden" cellpadding="0" cellspacing="0">
<tr><td style="background:#0b1a3a;padding:16px 24px;color:#ffffff;font-size:20px;font-weight:bold">${brandHeader()}</td></tr>
<tr><td style="padding:28px 24px">
<h1 style="margin:0 0 12px;font-size:20px">${esc(subject)}</h1>
<p style="margin:0 0 20px;font-size:15px;line-height:1.5;color:#44506b">${esc(intro)}</p>
${link ? `<a href="${esc(link)}" style="display:inline-block;background:#2bb3a0;color:#ffffff;text-decoration:none;font-weight:bold;padding:12px 24px;border-radius:999px">${esc(button)}</a>` : ''}
${code ? `<p style="margin:20px 0 0;font-size:28px;letter-spacing:6px;font-weight:bold">${esc(code)}</p>` : ''}
${note ? `<p style="margin:20px 0 0;font-size:13px;color:#7a869f">${esc(note)}</p>` : ''}
</td></tr></table></td></tr></table></body></html>`;
  return { subject, html, text };
}

// A message written by an admin. Blank lines become paragraphs; the button is optional.
export function renderAdminMessage({ name, subject, message, button, link }) {
  const first = (name || '').split(' ')[0] || 'there';
  const paras = String(message || '').replace(/\{name\}/gi, first).split(/\n{2,}/).map((x) => x.trim()).filter(Boolean);
  const text = [`Hello ${first},`, '', ...paras.flatMap((x) => [x, '']), link ? `${button || 'Open Hutors'}: ${link}\n` : '', '—', 'Hutors'].join('\n');
  const html = `<!doctype html><html><body style="margin:0;background:#f1f6fd;font-family:Arial,Helvetica,sans-serif;color:#0b1a3a">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" style="max-width:520px;background:#ffffff;border-radius:16px;overflow:hidden" cellpadding="0" cellspacing="0">
<tr><td style="background:#0b1a3a;padding:16px 24px;color:#ffffff;font-size:20px;font-weight:bold">${brandHeader()}</td></tr>
<tr><td style="padding:28px 24px">
<p style="margin:0 0 12px;font-size:15px">Hello ${esc(first)},</p>
${paras.map((x) => `<p style="margin:0 0 14px;font-size:15px;line-height:1.55;color:#33405a">${esc(x).replace(/\n/g, '<br>')}</p>`).join('')}
${link ? `<p style="margin:22px 0 0"><a href="${esc(link)}" style="display:inline-block;background:#2bb3a0;color:#ffffff;text-decoration:none;font-weight:bold;padding:12px 24px;border-radius:999px">${esc(button || 'Open Hutors')}</a></p>` : ''}
<p style="margin:24px 0 0;font-size:14px;color:#33405a">The Hutors team</p>
</td></tr>
<tr><td style="padding:16px 24px;background:#f8fafc;font-size:12px;color:#7a869f">You are receiving this message because you signed up as a teacher on Hutors.</td></tr>
</table></td></tr></table></body></html>`;
  return { subject, html, text };
}
