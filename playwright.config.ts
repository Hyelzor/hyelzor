import { defineConfig } from '@playwright/test';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const baseURL = 'http://127.0.0.1:3210';
export default defineConfig({
  testDir: './tests',
  use: { baseURL, viewport: { width: 1440, height: 900 } },
  webServer: {
    command: 'npm run start -- --hostname 127.0.0.1 --port 3210',
    url: baseURL,
    env: { HYELZOR_DATA_DIR: mkdtempSync(join(tmpdir(), 'hyelzor-test-')), NODE_ENV: 'production' },
  },
});
