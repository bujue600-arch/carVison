/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_DIFY_API_BASE: string;
  readonly VITE_DIFY_APP_API_KEY: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
