import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src')
    }
  },
  test: {
    environment: 'node',
    exclude: ['**/node_modules/**', '**/tests/e2e/**', '**/scripts/**'],
    passWithNoTests: true,
    env: {
      NEXT_PUBLIC_SUPABASE_URL: "https://dummy.supabase.co",
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "dummy",
      NEXT_PUBLIC_LYNTRA_SUPABASE_URL: "https://dummy-lyntra.supabase.co",
      NEXT_PUBLIC_LYNTRA_SUPABASE_ANON_KEY: "dummy",
      SUPABASE_SERVICE_ROLE_KEY: "dummy",
      LYNTRA_ENCRYPTION_KEY: "00000000000000000000000000000000"
    }
  },
});
