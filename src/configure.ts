import { select, confirm, input, password } from '@inquirer/prompts';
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
      { name: 'Ollama', value: 'ollama' as Provider },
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
    let models: string[] = [];
    const apiBase = config.providers.ollama.apiBase || 'http://localhost:11434';

    console.log(
      '\n💡 Tip: To use cloud models (like kimi-k2.5:cloud), pull them first using `ollama pull <model>`.',
    );
    console.log('   Search for available cloud models at: https://ollama.com/search?c=cloud\n');

    let bigModel = '';
    let smallModel = '';

    while (true) {
      let models: string[] = [];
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
        const choices = [
          { name: '🔄 Refresh list...', value: 'refresh_list_flag' },
          ...models.map((m) => ({ name: m, value: m })),
        ];

        bigModel = await select({
          message: 'Select a large model for complex reasoning:',
          choices,
        });

        if (bigModel === 'refresh_list_flag') {
          console.log('\nRefreshing models...');
          continue;
        }

        smallModel = await select({
          message: 'Select a small model for fast responses:',
          choices,
        });

        if (smallModel === 'refresh_list_flag') {
          console.log('\nRefreshing models...');
          continue;
        }

        break;
      } else {
        console.log(`\nCould not fetch local models from ${apiBase}. Is Ollama running?`);
        const action = await select({
          message: 'No models found.',
          choices: [
            { name: '🔄 Refresh list', value: 'refresh_list_flag' },
            { name: '❌ Cancel configuration', value: 'cancel' },
          ],
        });

        if (action === 'refresh_list_flag') {
          console.log('\nRefreshing models...');
          continue;
        } else {
          return; // Exit configuration entirely
        }
      }
    }

    updates.providers!.ollama = {
      bigModel,
      smallModel,
    };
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
