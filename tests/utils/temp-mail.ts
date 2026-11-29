import { randomBytes } from 'node:crypto';

// mail.tm disposable inboxes (temp-mail.org blocks automated browsers).
// mail.tm rejects some usernames (for example ones containing "branding"), so keep labels short and neutral.
const API = 'https://api.mail.tm';

export type Inbox = { address: string; password: string; token: string };

async function mailtm(path: string, init?: RequestInit) {
  for (let attempt = 0; attempt < 5; attempt++) {
    const response = await fetch(`${API}${path}`, init);
    if (response.status !== 429) return response;
    await new Promise((resolve) => setTimeout(resolve, 3000));
  }
  throw new Error('mail.tm is rate limiting');
}

export async function createInbox(label: string): Promise<Inbox> {
  const domains = (await (await mailtm('/domains')).json()) as {
    'hydra:member': { domain: string }[];
  };
  const domain = domains['hydra:member'][0].domain;
  const address = `qa-test-${label.slice(0, 8)}-${randomBytes(3).toString('hex')}@${domain}`;
  const password = `Mb@${randomBytes(6).toString('hex')}`;
  const json = { 'Content-Type': 'application/json' };

  const created = await mailtm('/accounts', {
    method: 'POST',
    headers: json,
    body: JSON.stringify({ address, password }),
  });
  if (!created.ok) throw new Error(`mail.tm account failed: ${created.status}`);

  const auth = (await (
    await mailtm('/token', {
      method: 'POST',
      headers: json,
      body: JSON.stringify({ address, password }),
    })
  ).json()) as { token: string };
  return { address, password, token: auth.token };
}
