/**
 * Public runtime settings. They are read from the server's environment on each request and handed
 * to the browser in the page (see app/layout.tsx), so one image works for any deployment and
 * address: nothing is baked in at build time. Everything here is public by design; never add secrets.
 */
export interface PublicConfig {
  /** Base URL of owlmate-gateway. Empty means same origin (the gateway is served under /v1). */
  gatewayUrl: string;
  /** Supabase project URL, e.g. https://abcdefgh.supabase.co (sign-in only). */
  supabaseUrl: string;
  /** Supabase anon (publishable) key. Public by design. */
  supabaseAnonKey: string;
}

declare global {
  interface Window {
    __OWLMATE__?: PublicConfig;
  }
}

/** Server only: settings from the environment. */
export function readPublicConfig(env = process.env): PublicConfig {
  return {
    gatewayUrl: (env.GATEWAY_URL ?? '').replace(/\/$/, ''),
    supabaseUrl: (env.SUPABASE_URL ?? '').replace(/\/$/, ''),
    supabaseAnonKey: env.SUPABASE_ANON_KEY ?? '',
  };
}

/**
 * Settings for code that runs in both places: in the browser, what the server put in the page;
 * during server rendering, the server's own environment (the same values).
 */
export function publicConfig(): PublicConfig {
  if (typeof window === 'undefined') return readPublicConfig();
  return window.__OWLMATE__ ?? { gatewayUrl: '', supabaseUrl: '', supabaseAnonKey: '' };
}

/** Inline script that sets window.__OWLMATE__, safe to embed in HTML. */
export function configScript(config: PublicConfig): string {
  return `window.__OWLMATE__=${JSON.stringify(config).replace(/</g, '\\u003c')};`;
}
