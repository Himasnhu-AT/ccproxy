import { select, confirm, input, password } from '@inquirer/prompts';
import { execSync } from 'node:child_process';
import { config, Provider } from './config.js';

export async function runConfigure() {
  console.log('Current Configuration:');
  console.log(JSON.stringify(config.summary(), null, 2));
  console.log('\n---');

  const proceed = await confirm({
    message: 'Do you want to update this configuration interactively?',
    default: true,
  });

  if (!proceed) {
    console.log('Configuration unchanged.');
    return;
  }

  const preferredProvider = await select({
    message: 'Select your preferred provider:',
    choices: [
      { name: 'Ollama (Local/Cloud)', value: 'ollama' as Provider },
      { name: 'OpenAI', value: 'openai' as Provider },
      { name: 'Gemini', value: 'gemini' as Provider },
    ],
    default: 'ollama',
  });

  const updates: Parameters<typeof config.save>[0] = {
    preferredProvider,
    providers: {},
  };

  if (preferredProvider === 'ollama') {
    const ollamaSource = await select({
      message: 'Do you want to use local or cloud models for Ollama?',
      choices: [
        { name: 'Cloud models', value: 'cloud' },
        { name: 'Local models', value: 'local' },
      ],
    });

    if (ollamaSource === 'local') {
      let models: string[] = [];
      const apiBase = config.providers.ollama.apiBase || 'http://localhost:11434';
      try {
        const res = await fetch(`${apiBase}/api/tags`);
        if (res.ok) {
          const data = await res.json();
          models = data.models?.map((m: any) => m.name) || [];
        }
      } catch (e) {
        // Silently ignore or warn below
      }

      if (models.length > 0) {
        const bigModel = await select({
          message: 'Select a local big model:',
          choices: models.map((m) => ({ name: m, value: m })),
        });
        const smallModel = await select({
          message: 'Select a local small model:',
          choices: models.map((m) => ({ name: m, value: m })),
        });
        updates.providers!.ollama = {
          bigModel: bigModel,
          smallModel: smallModel,
        };
      } else {
        console.log(`\nCould not fetch local models from ${apiBase}. Is Ollama running?`);
        const bigModel = await input({
          message: 'Please enter the big model name manually:',
          default: 'llama3.2:3b',
        });
        const smallModel = await input({
          message: 'Please enter the small model name manually:',
          default: 'llama3.2:3b',
        });
        updates.providers!.ollama = {
          bigModel: bigModel,
          smallModel: smallModel,
        };
      }
    } else {
      let loggedIn = false;
      try {
        const output = execSync('ollama login', { stdio: 'pipe', encoding: 'utf-8' });
        if (output.includes('You are already signed in') || output.includes('Signed in as')) {
          loggedIn = true;
        }
      } catch (err: any) {
        // If it asks for interactive input, it typically fails pipe or returns an error we can catch
        loggedIn = false;
      }

      if (!loggedIn) {
        console.log('\n❌ You are not logged into Ollama. Cloud models require authentication.');
        console.log(
          '👉 Please run `ollama login` in your terminal to authenticate, then try again.\n',
        );
        return; // Exit configuration
      }

      console.log('\n✅ Verified Ollama login status.');
      console.log(
        'For cloud models, you can search available options at: https://ollama.com/search?c=cloud\n',
      );
      const bigModel = await input({
        message: 'Enter the cloud big model name:',
        default: 'kimi-k2.5:cloud',
      });
      const smallModel = await input({
        message: 'Enter the cloud small model name:',
        default: 'kimi-k2.5:cloud',
      });
      updates.providers!.ollama = {
        bigModel: bigModel,
        smallModel: smallModel,
      };
    }
  } else {
    // For OpenAI or Gemini
    const apiKey = await password({
      message: `Enter your ${preferredProvider} API key (leave blank to keep current):`,
      mask: '*',
    });

    if (!updates.providers![preferredProvider as Provider]) {
      updates.providers![preferredProvider as Provider] = {};
    }

    if (apiKey) {
      updates.providers![preferredProvider as Provider].apiKey = apiKey;
    }

    const bigModel = await input({
      message: `Enter the big model for ${preferredProvider}:`,
      default: config.providers[preferredProvider as Provider]?.bigModel || '',
    });
    const smallModel = await input({
      message: `Enter the small model for ${preferredProvider}:`,
      default: config.providers[preferredProvider as Provider]?.smallModel || '',
    });

    updates.providers![preferredProvider as Provider].bigModel = bigModel;
    updates.providers![preferredProvider as Provider].smallModel = smallModel;
  }

  config.save(updates);
  console.log('\n✅ Configuration updated successfully!');
  console.log('Current Configuration Summary:');
  console.log(JSON.stringify(config.summary(), null, 2));
}
