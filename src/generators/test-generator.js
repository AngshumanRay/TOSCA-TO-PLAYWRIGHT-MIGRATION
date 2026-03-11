/**
 * ╔══════════════════════════════════════════════════════════════╗
 * ║                Playwright Test Generator                      ║
 * ║                                                              ║
 * ║  Converts TOSCA Test Cases into Playwright spec files.       ║
 * ║  Each test case becomes a .spec.js file with proper          ║
 * ║  imports, test structure, and assertions.                    ║
 * ╚══════════════════════════════════════════════════════════════╝
 *
 * TOSCA → PLAYWRIGHT MAPPING:
 * ──────────────────────────
 * TOSCA TestCase     → Playwright test.describe() block
 * TOSCA TestStep     → Playwright test step (action or assertion)
 * TOSCA Navigate     → page.goto(url)
 * TOSCA Fill/Input   → page.fill() or page.type()
 * TOSCA Click        → page.click()
 * TOSCA VerifyVisible→ expect(locator).toBeVisible()
 * TOSCA VerifyText   → expect(locator).toHaveText()
 * TOSCA VerifyValue  → expect(locator).toHaveValue()
 */

/**
 * Generates a Playwright test file from a TOSCA test case.
 *
 * @param {Object} testCase - Parsed test case from TSU
 * @param {Array} allModules - All parsed modules (for lookup)
 * @param {Array} testData - All parsed test data
 * @param {Array} usedModuleNames - Names of modules used in this test
 * @returns {string} JavaScript source code for the test file
 */
function generateTestFile(testCase, allModules, testData, usedModuleNames) {
  // Build a module lookup map for quick access
  const moduleLookup = {};
  allModules.forEach(m => { moduleLookup[m.name] = m; });

  let code = '';

  // ── File Header ─────────────────────────────────────────────────────────
  code += `/**\n`;
  code += ` * Test: ${testCase.name}\n`;
  code += ` * ${'─'.repeat(50)}\n`;
  code += ` * ${testCase.description}\n`;
  code += ` *\n`;
  code += ` * Priority: ${testCase.priority}\n`;
  code += ` * Migrated from TOSCA Test Case\n`;
  code += ` * Steps: ${testCase.steps.length}\n`;
  code += ` */\n\n`;

  // ── Imports ─────────────────────────────────────────────────────────────
  code += `const { test, expect } = require('@playwright/test');\n`;

  // Import page objects for all modules used in this test
  for (const moduleName of usedModuleNames) {
    if (moduleLookup[moduleName]) {
      code += `const { ${moduleName} } = require('../pages/${moduleName}.page');\n`;
    }
  }

  // Import test data
  code += `const testData = require('../test-data/test-data.json');\n`;
  code += `\n`;

  // ── Test Block ──────────────────────────────────────────────────────────
  const readableName = testCase.name
    .replace(/^TC\d+_/, '')              // Remove TC001_ prefix
    .replace(/_/g, ' ');                  // Replace underscores with spaces

  code += `test.describe('${escapeString(readableName)}', () => {\n\n`;

  // Declare page object variables
  const declaredPages = new Set();
  code += `  // Page Object instances\n`;
  for (const moduleName of usedModuleNames) {
    if (moduleLookup[moduleName]) {
      const varName = toCamelCase(moduleName);
      declaredPages.add(moduleName);
      code += `  let ${varName};\n`;
    }
  }

  // beforeEach - initialize page objects
  code += `\n`;
  code += `  test.beforeEach(async ({ page }) => {\n`;
  for (const moduleName of usedModuleNames) {
    if (declaredPages.has(moduleName)) {
      const varName = toCamelCase(moduleName);
      code += `    ${varName} = new ${moduleName}(page);\n`;
    }
  }
  code += `  });\n\n`;

  // ── The Test ────────────────────────────────────────────────────────────
  code += `  test('${escapeString(testCase.description)}', async ({ page }) => {\n`;

  // Generate each step
  let previousModule = '';

  for (const step of testCase.steps) {
    const module = moduleLookup[step.module];
    if (!module) continue;

    const varName = toCamelCase(step.module);

    // Add a comment when switching to a different page
    if (step.module !== previousModule) {
      code += `\n    // ── ${step.module} ──────────────────────────────────\n`;
      previousModule = step.module;
    }

    // Add step description as comment
    code += `    // Step ${step.order}: ${step.description}\n`;

    // Generate the action code
    const actionCode = generateAction(step, module, varName);
    code += `    ${actionCode}\n`;
  }

  code += `  });\n\n`;
  code += `});\n`;

  return code;
}

// ═══════════════════════════════════════════════════════════════════════════════
// ACTION CODE GENERATOR
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Generates the Playwright code for a single test step.
 *
 * Maps TOSCA actions to Playwright commands:
 *
 * TOSCA Action    → Playwright Code
 * ─────────────────────────────────────────────
 * Navigate        → await page.goto(url)
 * Fill            → await element.fill(value)
 * Click           → await element.click()
 * VerifyVisible   → await expect(element).toBeVisible()
 * VerifyText      → await expect(element).toHaveText(value)
 * VerifyValue     → await expect(element).toHaveValue(value)
 * Select          → await element.selectOption(value)
 * Check           → await element.check()
 * Uncheck         → await element.uncheck()
 *
 * @param {Object} step - The test step
 * @param {Object} module - The module (page) this step belongs to
 * @param {string} pageVar - Variable name for the page object
 * @returns {string} Playwright code for this step
 */
function generateAction(step, module, pageVar) {
  const { actionType, target, value } = step;

  // Find the element definition in the module
  const element = module.elements.find(e => e.name === target);

  switch (actionType) {
    // ── NAVIGATION ────────────────────────────────────────────────────────
    case 'Navigate':
      if (module.url) {
        return `await ${pageVar}.navigate();`;
      }
      return `await page.goto('${module.url || '/'}');`;

    // ── FILL / INPUT ──────────────────────────────────────────────────────
    case 'Fill':
    case 'Input':
    case 'Type':
      if (element) {
        const methodName = `fill${target}`;
        return `await ${pageVar}.${methodName}('${escapeString(value)}');`;
      }
      return `await page.fill('[id="${target}"]', '${escapeString(value)}');`;

    // ── CLICK ─────────────────────────────────────────────────────────────
    case 'Click':
      if (element) {
        const methodName = `click${target}`;
        return `await ${pageVar}.${methodName}();`;
      }
      return `await page.click('[id="${target}"]');`;

    // ── VERIFY VISIBLE ────────────────────────────────────────────────────
    case 'VerifyVisible':
    case 'WaitForVisible':
      if (element) {
        const propName = toCamelCase(target);
        return `await expect(${pageVar}.${propName}).toBeVisible();`;
      }
      return `await expect(page.locator('[id="${target}"]')).toBeVisible();`;

    // ── VERIFY TEXT ───────────────────────────────────────────────────────
    case 'VerifyText':
    case 'VerifyContainsText':
      if (element) {
        const propName = toCamelCase(target);
        if (value) {
          return `await expect(${pageVar}.${propName}).toContainText('${escapeString(value)}');`;
        }
        return `await expect(${pageVar}.${propName}).toBeVisible();`;
      }
      return `await expect(page.locator('[id="${target}"]')).toHaveText('${escapeString(value)}');`;

    // ── VERIFY VALUE ──────────────────────────────────────────────────────
    case 'VerifyValue':
      if (element) {
        const propName = toCamelCase(target);
        return `await expect(${pageVar}.${propName}).toHaveValue('${escapeString(value)}');`;
      }
      return `await expect(page.locator('[id="${target}"]')).toHaveValue('${escapeString(value)}');`;

    // ── CHECK / UNCHECK ───────────────────────────────────────────────────
    case 'Check':
      return `await ${pageVar}.set${target}(true);`;

    case 'Uncheck':
      return `await ${pageVar}.set${target}(false);`;

    // ── SELECT ────────────────────────────────────────────────────────────
    case 'Select':
      return `await ${pageVar}.select${target}('${escapeString(value)}');`;

    // ── WAIT ──────────────────────────────────────────────────────────────
    case 'Wait':
      return `await page.waitForTimeout(${parseInt(value, 10) || 1000});`;

    // ── DEFAULT ───────────────────────────────────────────────────────────
    default:
      return `// TODO: Manual migration needed for action "${actionType}" on "${target}"`;
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// UTILITY FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════════════

function toCamelCase(str) {
  return str.charAt(0).toLowerCase() + str.slice(1);
}

function escapeString(str) {
  return (str || '').replace(/'/g, "\\'");
}

module.exports = { generateTestFile };
