// Public links always point to a page with the latest verified channels.
// The password-reset reply address must never enter the page or the browser bundle.
export const destinySupportHref = "/contact";

// Public support channel requested by the site owner. A phone-number Telegram
// link works only when the account's privacy settings allow phone discovery.
export const destinyTelegramHref = "https://t.me/+19413335526";

// Publish only an explicitly configured first-party mailbox. Never guess an
// address or leak the recovery reply-to as a substitute for a public channel.
export function brandMailbox(input?: string) {
  const value = input?.trim();
  return value && value.length <= 80 && /^[a-z0-9_+-]+(?:\.[a-z0-9_+-]+)*@destinypixel\.com$/i.test(value)
    ? value : undefined;
}
export const publicSupportEmail = brandMailbox(process.env.NEXT_PUBLIC_DESTINY_SUPPORT_EMAIL);
