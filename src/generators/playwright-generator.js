/**
 * ╔══════════════════════════════════════════════════════════════╗
 * ║              Playwright Project Generator                    ║
 * ║                                                              ║
 * ║  Takes the parsed JSON from TSU and generates a complete    ║
 * ║  Playwright project with Page Object Model (POM).           ║
 * ╚══════════════════════════════════════════════════════════════╝
 *
 * WHAT THIS FILE DOES:
 * ────────────────────
 * This is the main orchestrator that calls individual generators:
 *
 * 1. Page Object Generator  → Creates page classes (pages/*.page.js)
 * 2. Test Generator          → Creates test files (tests/*.spec.js)
 * 3. Test Data Generator     → Creates data files (test-data/*.json)
 * 4. Config Generator        → Creates playwright.config.js & package.json
 *
 * OUTPUT PROJECT STRUCTURE:
 * ────────────────────────
 * output/
 * ├── pages/                    ← Page Object Model classes
 * │   ├── LoginPage.page.js
 * │   ├── HomePage.page.js
 * │   └── ...
 * ├── tests/                    ← Playwright test files
 * │   ├── TC001_Successful_Login.spec.js
 * │   └── ...
 * ├── test-data/                ← Test data as JSON
 * │   └── test-data.json
 * ├── playwright.config.js      ← Playwright configuration
 * └── package.json              ← Dependencies
 */

const fs = require('fs-extra');
const path = require('path');

const { generatePageObject } = require('./page-object-generator');
const { generateTestFile } = require('./test-generator');

/**
 * Main generator function - creates the entire Playwright project
 *
 * @param {Object} parsedData - The parsed TSU data (from tsu-parser)
 * @param {Object} config - User configuration (output path, base URL, etc.)
 * @returns {Object} Summary of generated files
 */
async function generatePlaywrightProject(parsedData, config) {
  const outputDir = config.output;
  const { modules, testData, testCases, metadata } = parsedData;

  // Track generated files for summary
  const result = {
    pageObjects: [],
    testFiles: [],
    dataFiles: [],
    configFiles: []
  };

  // ── 1. Create Directory Structure ───────────────────────────────────────
  await fs.ensureDir(path.join(outputDir, 'pages'));
  await fs.ensureDir(path.join(outputDir, 'tests'));
  await fs.ensureDir(path.join(outputDir, 'test-data'));

  // ── 2. Determine Base URL ───────────────────────────────────────────────
  let baseUrl = config.baseUrl || '';
  if (!baseUrl && modules.length > 0 && modules[0].url) {
    // Extract base URL from first module's URL
    try {
      const urlObj = new URL(modules[0].url);
      baseUrl = `${urlObj.protocol}//${urlObj.host}`;
    } catch (e) {
      baseUrl = 'http://localhost:3000';
    }
  }

  // ── 3. Generate Page Object Files ──────────────────────────────────────
  for (const module of modules) {
    const pageCode = generatePageObject(module);
    const fileName = `${module.name}.page.js`;
    const filePath = path.join(outputDir, 'pages', fileName);

    await fs.writeFile(filePath, pageCode, 'utf-8');
    result.pageObjects.push(fileName);
  }

  // ── 4. Generate Test Data File ─────────────────────────────────────────
  const testDataObj = {};
  testData.forEach((ds) => {
    testDataObj[ds.name] = ds.parameters;
  });

  const dataFilePath = path.join(outputDir, 'test-data', 'test-data.json');
  await fs.writeJson(dataFilePath, testDataObj, { spaces: 2 });
  result.dataFiles.push('test-data.json');

  // ── 5. Generate Test Files ─────────────────────────────────────────────
  for (const testCase of testCases) {
    // Figure out which modules (pages) this test case uses
    const usedModules = [...new Set(testCase.steps.map(s => s.module))];

    const testCode = generateTestFile(testCase, modules, testData, usedModules);
    const fileName = `${testCase.name}.spec.js`;
    const filePath = path.join(outputDir, 'tests', fileName);

    await fs.writeFile(filePath, testCode, 'utf-8');
    result.testFiles.push(fileName);
  }

  // ── 6. Generate Playwright Config ──────────────────────────────────────
  const playwrightConfig = generatePlaywrightConfig(baseUrl);
  await fs.writeFile(
    path.join(outputDir, 'playwright.config.js'),
    playwrightConfig,
    'utf-8'
  );
  result.configFiles.push('playwright.config.js');

  // ── 7. Generate Package.json ───────────────────────────────────────────
  const packageJson = generatePackageJson(metadata);
  await fs.writeJson(
    path.join(outputDir, 'package.json'),
    packageJson,
    { spaces: 2 }
  );
  result.configFiles.push('package.json');

  // ── 8. Generate Migration Report ───────────────────────────────────────
  const report = generateMigrationReport(parsedData, result, config);
  await fs.writeFile(
    path.join(outputDir, 'MIGRATION_REPORT.md'),
    report,
    'utf-8'
  );
  result.configFiles.push('MIGRATION_REPORT.md');

  return result;
}

// ═══════════════════════════════════════════════════════════════════════════════
// CONFIG GENERATORS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Generates playwright.config.js with sensible defaults
 */
function generatePlaywrightConfig(baseUrl) {
  return `// @ts-check
const { defineConfig, devices } = require('@playwright/test');

/**
 * Playwright Configuration
 * ────────────────────────
 * Auto-generated from TOSCA .TSU file migration.
 *
 * Docs: https://playwright.dev/docs/test-configuration
 */
module.exports = defineConfig({
  // ── Test Directory ──────────────────────────────────────────
  testDir: './tests',

  // ── Run Settings ────────────────────────────────────────────
  fullyParallel: true,              // Run tests in parallel
  forbidOnly: !!process.env.CI,     // Fail CI if test.only is left
  retries: process.env.CI ? 2 : 0,  // Retry on CI only
  workers: process.env.CI ? 1 : undefined,
  timeout: 30000,                    // 30 second timeout per test

  // ── Reporter ────────────────────────────────────────────────
  reporter: [
    ['html', { open: 'never' }],     // HTML report
    ['list']                          // Console output
  ],

  // ── Shared Settings ─────────────────────────────────────────
  use: {
    baseURL: '${baseUrl}',
    trace: 'on-first-retry',         // Capture trace on retry
    screenshot: 'only-on-failure',   // Screenshot on failure
    video: 'retain-on-failure',      // Video on failure
  },

  // ── Browser Projects ────────────────────────────────────────
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    // Uncomment to test on more browsers:
    // {
    //   name: 'firefox',
    //   use: { ...devices['Desktop Firefox'] },
    // },
    // {
    //   name: 'webkit',
    //   use: { ...devices['Desktop Safari'] },
    // },
  ],
});
`;
}

/**
 * Generates package.json for the output project
 */
function generatePackageJson(metadata) {
  return {
    name: toKebabCase(metadata.name || 'playwright-tests'),
    version: '1.0.0',
    description: `Playwright tests migrated from TOSCA suite: ${metadata.name}`,
    scripts: {
      'test': 'npx playwright test',
      'test:headed': 'npx playwright test --headed',
      'test:ui': 'npx playwright test --ui',
      'test:debug': 'npx playwright test --debug',
      'report': 'npx playwright show-report'
    },
    devDependencies: {
      '@playwright/test': '^1.40.0'
    }
  };
}

/**
 * Generates a migration report showing what was converted
 */
function generateMigrationReport(parsedData, result, config) {
  const { modules, testCases, testData, metadata } = parsedData;

  let report = `# 🎭 TOSCA → Playwright Migration Report\n\n`;
  report += `**Generated on:** ${new Date().toISOString()}\n`;
  report += `**Source:** ${config.input}\n`;
  report += `**TOSCA Suite:** ${metadata.name}\n\n`;

  report += `## 📊 Summary\n\n`;
  report += `| Item | Count |\n`;
  report += `|------|-------|\n`;
  report += `| Modules (→ Page Objects) | ${modules.length} |\n`;
  report += `| Test Cases (→ Spec Files) | ${testCases.length} |\n`;
  report += `| Data Sets (→ JSON Data) | ${testData.length} |\n\n`;

  report += `## 📄 Generated Files\n\n`;

  report += `### Page Objects\n`;
  result.pageObjects.forEach(f => { report += `- \`pages/${f}\`\n`; });

  report += `\n### Test Files\n`;
  result.testFiles.forEach(f => { report += `- \`tests/${f}\`\n`; });

  report += `\n### Test Data\n`;
  result.dataFiles.forEach(f => { report += `- \`test-data/${f}\`\n`; });

  report += `\n## 🔄 Mapping Reference\n\n`;
  report += `### TOSCA Module → Playwright Page Object\n\n`;
  report += `| TOSCA Module | Page Object File | Elements |\n`;
  report += `|-------------|-----------------|----------|\n`;
  modules.forEach(m => {
    report += `| ${m.name} | \`pages/${m.name}.page.js\` | ${m.elements.length} |\n`;
  });

  report += `\n### TOSCA Test Case → Playwright Test\n\n`;
  report += `| TOSCA Test Case | Test File | Steps | Priority |\n`;
  report += `|----------------|----------|-------|----------|\n`;
  testCases.forEach(tc => {
    report += `| ${tc.name} | \`tests/${tc.name}.spec.js\` | ${tc.steps.length} | ${tc.priority} |\n`;
  });

  report += `\n## 🚀 Quick Start\n\n`;
  report += `\`\`\`bash\n`;
  report += `cd ${config.output}\n`;
  report += `npm install\n`;
  report += `npx playwright install\n`;
  report += `npx playwright test\n`;
  report += `\`\`\`\n`;

  report += `\n## ⚠️ Post-Migration Checklist\n\n`;
  report += `- [ ] Update the \`baseURL\` in \`playwright.config.js\` if needed\n`;
  report += `- [ ] Review generated locators and update if the app uses dynamic IDs\n`;
  report += `- [ ] Add any custom waits or assertions specific to your application\n`;
  report += `- [ ] Update test data values in \`test-data/test-data.json\`\n`;
  report += `- [ ] Run tests and fix any locator issues\n`;
  report += `- [ ] Add CI/CD pipeline configuration\n`;

  return report;
}

// ═══════════════════════════════════════════════════════════════════════════════
// UTILITY
// ═══════════════════════════════════════════════════════════════════════════════

function toKebabCase(str) {
  return str.replace(/([a-z])([A-Z])/g, '$1-$2')
    .replace(/[_\s]+/g, '-')
    .toLowerCase();
}

module.exports = { generatePlaywrightProject };
