// Node-only. Never import into a client component, metadata, or a public URL.
import { env } from "node:process";

export const defaultSupportEmail = "liyu321@gmail.com";
const configuredSupportEmail = env.NEXT_PUBLIC_DESTINY_SUPPORT_EMAIL?.trim();

// Accept one plain mailbox, never display names, URL parameters or injected headers.
export const destinySupportEmail = configuredSupportEmail
  && configuredSupportEmail.length <= 254
  && /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(configuredSupportEmail)
  ? configuredSupportEmail
  : defaultSupportEmail;
