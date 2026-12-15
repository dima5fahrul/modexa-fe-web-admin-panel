/// <reference types="vite/client" />

// Build-time env contract (both optional).
interface ImportMetaEnv {
  readonly VITE_USER_PORTAL_URL?: string;
  readonly VITE_API_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
