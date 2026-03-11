#!/usr/bin/env node

/**
 * ╔══════════════════════════════════════════════════════════════╗
 * ║           TOSCA to Playwright Migration Tool                ║
 * ║                                                              ║
 * ║  Converts Tricentis TOSCA .TSU files into Playwright tests  ║
 * ║  with Page Object Model (POM) architecture.                 ║
 * ╚══════════════════════════════════════════════════════════════╝
 *
 * HOW IT WORKS (3 Simple Steps):
 * ──────────────────────────────
 * Step 1: Parse .TSU (XML) → Extracts modules, test data, test cases
 * Step 2: Convert to JSON   → Creates a clean intermediate format
 * Step 3: Generate Code     → Produces Playwright tests + Page Objects
 */

const { Command } = require('commander');
const inquirer = require('inquirer');
const chalk = require('chalk');
const ora = require('ora');
const path = require('path');
const fs = require('fs-extra');

const { parseTSU } = require('./parsers/tsu-parser');
const { generatePlaywrightProject } = require('./generators/playwright-generator');

// ─── Banner ──────────────────────────────────────────────────────────────────
function showBanner() {
  console.log(chalk.cyan.bold(`
╔══════════════════════════════════════════════════════════════════╗
║                                                                  ║
║   🎭  TOSCA  →  Playwright Migration Tool                       ║
║                                                                  ║
║   Convert your .TSU files to Playwright tests automatically!     ║
║                                                                  ║
╚══════════════════════════════════════════════════════════════════╝
  `));
}

// ─── Interactive Mode (for non-technical users) ──────────────────────────────
async function interactiveMode() {
  showBanner();
  console.log(chalk.yellow('  📋 Interactive Mode - Just answer a few questions!\n'));

  const answers = await inquirer.prompt([
    {
      type: 'input',
      name: 'input',
      message: chalk.green('📂 Where is your .TSU file?'),
      default: 'samples/sample-ecommerce.tsu',
      validate: (val) => {
        if (!val.endsWith('.tsu') && !val.endsWith('.TSU')) {
          return 'Please provide a .TSU file path';
        }
        return true;
      }
    },
    {
      type: 'input',
      name: 'output',
      message: chalk.green('📁 Where should I save the Playwright project?'),
      default: 'output'
    },
    {
      type: 'input',
      name: 'baseUrl',
      message: chalk.green('🌐 What is the base URL of your application?'),
      default: 'https://demo-store.example.com'
    },
    {
      type: 'confirm',
      name: 'saveJson',
      message: chalk.green('💾 Save intermediate JSON file? (useful for review)'),
      default: true
    }
  ]);

  return answers;
}

// ─── Main Execution ──────────────────────────────────────────────────────────
async function main() {
  const program = new Command();

  program
    .name('tosca2pw')
    .description('Convert TOSCA .TSU files to Playwright tests with Page Object Model')
    .version('1.0.0')
    .option('-i, --input <path>', 'Path to the .TSU file')
    .option('-o, --output <dir>', 'Output directory for Playwright project', 'output')
    .option('-b, --base-url <url>', 'Base URL of the application')
    .option('-j, --save-json', 'Save intermediate JSON file', true)
    .option('--interactive', 'Run in interactive mode (guided)', false);

  program.parse(process.argv);
  const opts = program.opts();

  let config;

  // If no input provided or interactive flag, use interactive mode
  if (!opts.input || opts.interactive) {
    config = await interactiveMode();
  } else {
    showBanner();
    config = {
      input: opts.input,
      output: opts.output,
      baseUrl: opts.baseUrl || '',
      saveJson: opts.saveJson
    };
  }

  // Resolve paths
  config.input = path.resolve(config.input);
  config.output = path.resolve(config.output);

  // ── Step 1: Validate Input ──────────────────────────────────────────────
  console.log('');
  const spinner1 = ora(chalk.blue('Step 1/3: Reading .TSU file...')).start();

  if (!await fs.pathExists(config.input)) {
    spinner1.fail(chalk.red(`File not found: ${config.input}`));
    process.exit(1);
  }

  spinner1.succeed(chalk.green('Step 1/3: .TSU file found ✓'));

  // ── Step 2: Parse TSU → JSON ────────────────────────────────────────────
  const spinner2 = ora(chalk.blue('Step 2/3: Parsing .TSU → JSON...')).start();

  let parsedData;
  try {
    parsedData = await parseTSU(config.input);
    spinner2.succeed(chalk.green(`Step 2/3: Parsed successfully ✓`));

    // Show summary
    console.log(chalk.gray('  ├── Modules found:    ') + chalk.white.bold(parsedData.modules.length));
    console.log(chalk.gray('  ├── Test Cases found: ') + chalk.white.bold(parsedData.testCases.length));
    console.log(chalk.gray('  └── Data Sets found:  ') + chalk.white.bold(parsedData.testData.length));
  } catch (err) {
    spinner2.fail(chalk.red('Failed to parse .TSU file'));
    console.error(chalk.red(err.message));
    process.exit(1);
  }

  // Save intermediate JSON
  if (config.saveJson) {
    const jsonPath = path.join(config.output, 'intermediate', 'parsed-tsu.json');
    await fs.ensureDir(path.dirname(jsonPath));
    await fs.writeJson(jsonPath, parsedData, { spaces: 2 });
    console.log(chalk.gray(`  💾 JSON saved: ${jsonPath}`));
  }

  // ── Step 3: Generate Playwright Project ─────────────────────────────────
  const spinner3 = ora(chalk.blue('Step 3/3: Generating Playwright project...')).start();

  try {
    const result = await generatePlaywrightProject(parsedData, config);
    spinner3.succeed(chalk.green('Step 3/3: Playwright project generated ✓'));

    // Show what was generated
    console.log(chalk.gray('  ├── Page Objects:  ') + chalk.white.bold(result.pageObjects.length));
    console.log(chalk.gray('  ├── Test Files:    ') + chalk.white.bold(result.testFiles.length));
    console.log(chalk.gray('  ├── Test Data:     ') + chalk.white.bold(result.dataFiles.length));
    console.log(chalk.gray('  └── Config Files:  ') + chalk.white.bold(result.configFiles.length));
  } catch (err) {
    spinner3.fail(chalk.red('Failed to generate Playwright project'));
    console.error(chalk.red(err.message));
    process.exit(1);
  }

  // ── Done! ───────────────────────────────────────────────────────────────
  console.log(chalk.cyan.bold(`
╔══════════════════════════════════════════════════════════════════╗
║  ✅ Migration Complete!                                          ║
╚══════════════════════════════════════════════════════════════════╝
  `));

  console.log(chalk.white('  Your Playwright project is ready at:'));
  console.log(chalk.yellow.bold(`  📁 ${config.output}\n`));

  console.log(chalk.white('  To run the generated tests:\n'));
  console.log(chalk.gray('  $ ') + chalk.green(`cd ${config.output}`));
  console.log(chalk.gray('  $ ') + chalk.green('npm install'));
  console.log(chalk.gray('  $ ') + chalk.green('npx playwright install'));
  console.log(chalk.gray('  $ ') + chalk.green('npx playwright test'));
  console.log(chalk.gray('  $ ') + chalk.green('npx playwright test --ui') + chalk.gray('  (visual mode)\n'));

  console.log(chalk.white('  Project Structure:'));
  console.log(chalk.gray(`  ${config.output}/`));
  console.log(chalk.gray('  ├── pages/           ') + chalk.dim('← Page Object Model classes'));
  console.log(chalk.gray('  ├── tests/           ') + chalk.dim('← Playwright test files'));
  console.log(chalk.gray('  ├── test-data/       ') + chalk.dim('← Test data (JSON)'));
  console.log(chalk.gray('  ├── intermediate/    ') + chalk.dim('← Parsed TSU as JSON'));
  console.log(chalk.gray('  ├── playwright.config.js'));
  console.log(chalk.gray('  └── package.json\n'));
}

main().catch((err) => {
  console.error(chalk.red('Unexpected error:'), err);
  process.exit(1);
});
