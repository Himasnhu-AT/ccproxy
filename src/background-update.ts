import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
// In dev (src/) it's ../, in prod (dist/) it's ../
const { version: currentVersion } = require('../package.json');

const CONFIG_DIR = path.join(os.homedir(), '.ccproxy');
const STATUS_FILE = path.join(CONFIG_DIR, 'update-status.json');
const LOG_FILE = path.join(CONFIG_DIR, 'background-update.log');

// Passed from parent update-checker
const isVerbose = process.argv.includes('--verbose');

// Update this to match your deployed URL for Next.js when ready
const VERSION_URL = 'http://localhost:3000/api/version';

async function checkUpdate() {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout

    const res = await fetch(VERSION_URL, {
      signal: controller.signal,
      headers: { 'Cache-Control': 'no-cache' },
    });

    clearTimeout(timeoutId);

    if (res.ok) {
      const latestVersion = (await res.text()).trim();

      if (!fs.existsSync(CONFIG_DIR)) {
        fs.mkdirSync(CONFIG_DIR, { recursive: true });
      }

      fs.writeFileSync(
        STATUS_FILE,
        JSON.stringify(
          {
            latestVersion,
            lastChecked: Date.now(),
            currentVersion,
          },
          null,
          2,
        ),
      );

      if (isVerbose)
        fs.appendFileSync(
          LOG_FILE,
          `[${new Date().toISOString()}] Successfully grabbed version: ${latestVersion}\n`,
        );
    } else {
      if (isVerbose)
        fs.appendFileSync(
          LOG_FILE,
          `[${new Date().toISOString()}] Fetch failed. Status: ${res.status}\n`,
        );
    }
  } catch (err: any) {
    if (isVerbose)
      fs.appendFileSync(
        LOG_FILE,
        `[${new Date().toISOString()}] Background error: ${err.message}\n`,
      );
  }
}

checkUpdate();
