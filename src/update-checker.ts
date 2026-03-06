import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';
import { spawn, spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import chalk from 'chalk';
import { confirm } from '@inquirer/prompts';

const require = createRequire(import.meta.url);
const currentPackage = require('../package.json');
const currentVersion = currentPackage.version;

const CONFIG_DIR = path.join(os.homedir(), '.ccproxy');
const STATUS_FILE = path.join(CONFIG_DIR, 'update-status.json');
const UPDATE_SCRIPT_PATH = path.join(
  new URL('.', import.meta.url).pathname,
  'background-update.js',
);

export async function checkAndUpdate() {
  // 1. Synchronously check if there's a pending update
  let pendingUpdate = false;
  let latestVersion = currentVersion;

  if (fs.existsSync(STATUS_FILE)) {
    try {
      const statusContent = fs.readFileSync(STATUS_FILE, 'utf-8');
      const status = JSON.parse(statusContent);

      // Basic semver check for string comparison. E.g "0.1.1" !== "0.1.0"
      if (status.latestVersion && status.latestVersion !== currentVersion) {
        pendingUpdate = true;
        latestVersion = status.latestVersion;
      }
    } catch (e) {
      // ignore parse errors
    }
  }

  // 2. If update found, prompt synchronously
  if (pendingUpdate) {
    console.log(
      chalk.yellow(
        `\n🚀 A new version of claudebox is available! ${currentVersion} -> ${latestVersion}`,
      ),
    );

    // Check if inquirer/prompts is bypassed by strict shell pipes
    if (process.stdout.isTTY) {
      const doUpdate = await confirm({
        message: `Do you want to update to ${latestVersion} now?`,
        default: true,
      });

      if (doUpdate) {
        console.log(chalk.cyan('\nUpdating claudebox... Please wait.'));

        const result = spawnSync('npm', ['install', '-g', 'claudebox'], {
          stdio: 'inherit',
          shell: true,
        });

        if (result.status === 0) {
          console.log(chalk.green('✅ Update successful!'));
          // Delete the status file so we don't end in an immediate update loop if versions hadn't synced
          try {
            fs.unlinkSync(STATUS_FILE);
          } catch (e) {}

          console.log(chalk.cyan('Restarting ccproxy...\n'));
          // Respawn with the same arguments using the newly globally installed binary
          const newProcess = spawn('ccproxy', process.argv.slice(2), {
            stdio: 'inherit',
            shell: true,
            detached: false,
          });
          newProcess.on('close', (code) => {
            process.exit(code ?? 0);
          });
          return { handled: true }; // Tell CLI to not continue execution natively
        } else {
          console.log(chalk.red('Update failed. Resuming normal execution...\n'));
        }
      }
    } else {
      console.log(chalk.dim('Run `npm i -g claudebox` to update.\n'));
    }
  }

  // 3. Spawn the detached background checker
  if (fs.existsSync(UPDATE_SCRIPT_PATH)) {
    try {
      const { config } = await import('./config.js');
      const args = [UPDATE_SCRIPT_PATH];
      if (config.verbose > 0) args.push('--verbose');

      const child = spawn(process.execPath, args, {
        detached: true,
        stdio: 'ignore',
      });
      child.unref(); // Ensure parent can exit without waiting for this
      if (config.verbose > 0)
        console.log(chalk.dim(`[update-checker] Spawned background check with PID ${child.pid}`));
    } catch (e) {
      // Silent fail
    }
  }

  return { handled: false };
}
