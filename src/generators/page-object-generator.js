/**
 * ╔══════════════════════════════════════════════════════════════╗
 * ║              Page Object Model (POM) Generator               ║
 * ║                                                              ║
 * ║  Converts TOSCA Modules into Playwright Page Object classes. ║
 * ╚══════════════════════════════════════════════════════════════╝
 *
 * WHAT IS PAGE OBJECT MODEL (POM)?
 * ─────────────────────────────────
 * POM is a design pattern where each page/screen of the application
 * gets its own class. The class contains:
 *   - Locators for all UI elements on that page
 *   - Methods to interact with those elements
 *
 * This keeps tests clean and makes maintenance easy — if a button's
 * ID changes, you update it in ONE place (the page object), not in
 * every test that uses it.
 *
 * TOSCA → PLAYWRIGHT MAPPING:
 * ──────────────────────────
 * TOSCA Module       → Page Object Class
 * ModuleAttribute    → Element Locator + Getter
 * Module URL         → Navigation method
 * TechnicalType      → Locator strategy (id, text, role, etc.)
 *
 * EXAMPLE:
 * ────────
 * TOSCA:
 *   Module: LoginPage
 *     ModuleAttribute: UsernameField (HtmlInputText, id="username")
 *
 * Playwright:
 *   class LoginPage {
 *     get usernameField() { return this.page.locator('#username'); }
 *     async fillUsernameField(value) { ... }
 *   }
 */

/**
 * Generates a complete Page Object class for a TOSCA Module.
 *
 * @param {Object} module - Parsed module from TSU
 * @returns {string} JavaScript source code for the page object
 */
function generatePageObject(module) {
  const className = module.name;
  const elements = module.elements || [];

  let code = '';

  // ── File Header ─────────────────────────────────────────────────────────
  code += `/**\n`;
  code += ` * Page Object: ${className}\n`;
  code += ` * ${'─'.repeat(40)}\n`;
  code += ` * Auto-generated from TOSCA Module: ${className}\n`;
  code += ` * URL: ${module.url || 'N/A'}\n`;
  code += ` * Elements: ${elements.length}\n`;
  code += ` *\n`;
  code += ` * TOSCA Technical Type: ${module.technicalType || 'N/A'}\n`;
  code += ` */\n\n`;

  // ── Class Definition ────────────────────────────────────────────────────
  code += `class ${className} {\n\n`;

  // Constructor
  code += `  /**\n`;
  code += `   * @param {import('@playwright/test').Page} page - Playwright page instance\n`;
  code += `   */\n`;
  code += `  constructor(page) {\n`;
  code += `    this.page = page;\n`;
  if (module.url) {
    code += `    this.url = '${module.url}';\n`;
  }
  code += `  }\n\n`;

  // ── Element Locators (Getters) ──────────────────────────────────────────
  code += `  // ═══════════════════════════════════════════════════════════\n`;
  code += `  // ELEMENT LOCATORS\n`;
  code += `  // ═══════════════════════════════════════════════════════════\n\n`;

  for (const element of elements) {
    const locator = buildLocator(element);
    const propName = toCamelCase(element.name);

    code += `  /**\n`;
    code += `   * ${element.name}\n`;
    code += `   * TOSCA Type: ${element.toscaType}\n`;
    code += `   * Locators: ${JSON.stringify(element.locators)}\n`;
    code += `   */\n`;
    code += `  get ${propName}() {\n`;
    code += `    return ${locator};\n`;
    code += `  }\n\n`;
  }

  // ── Navigation Method ───────────────────────────────────────────────────
  if (module.url) {
    code += `  // ═══════════════════════════════════════════════════════════\n`;
    code += `  // NAVIGATION\n`;
    code += `  // ═══════════════════════════════════════════════════════════\n\n`;

    code += `  /**\n`;
    code += `   * Navigate to this page\n`;
    code += `   */\n`;
    code += `  async navigate() {\n`;
    code += `    await this.page.goto(this.url);\n`;
    code += `  }\n\n`;
  }

  // ── Action Methods ──────────────────────────────────────────────────────
  code += `  // ═══════════════════════════════════════════════════════════\n`;
  code += `  // ACTIONS\n`;
  code += `  // ═══════════════════════════════════════════════════════════\n\n`;

  for (const element of elements) {
    const propName = toCamelCase(element.name);
    const methodSuffix = element.name;

    // Generate action methods based on element type
    switch (element.elementType) {
      case 'input':
      case 'textarea':
        code += `  /**\n`;
        code += `   * Fill the ${element.name} field\n`;
        code += `   * @param {string} value - Text to enter\n`;
        code += `   */\n`;
        code += `  async fill${methodSuffix}(value) {\n`;
        code += `    await this.${propName}.fill(value);\n`;
        code += `  }\n\n`;
        break;

      case 'button':
      case 'link':
        code += `  /**\n`;
        code += `   * Click the ${element.name}\n`;
        code += `   */\n`;
        code += `  async click${methodSuffix}() {\n`;
        code += `    await this.${propName}.click();\n`;
        code += `  }\n\n`;
        break;

      case 'checkbox':
        code += `  /**\n`;
        code += `   * Check or uncheck the ${element.name}\n`;
        code += `   * @param {boolean} checked - Whether to check or uncheck\n`;
        code += `   */\n`;
        code += `  async set${methodSuffix}(checked = true) {\n`;
        code += `    if (checked) {\n`;
        code += `      await this.${propName}.check();\n`;
        code += `    } else {\n`;
        code += `      await this.${propName}.uncheck();\n`;
        code += `    }\n`;
        code += `  }\n\n`;
        break;

      case 'select':
        code += `  /**\n`;
        code += `   * Select an option from ${element.name}\n`;
        code += `   * @param {string} option - Option to select\n`;
        code += `   */\n`;
        code += `  async select${methodSuffix}(option) {\n`;
        code += `    await this.${propName}.selectOption(option);\n`;
        code += `  }\n\n`;
        break;

      default:
        // For display elements (headings, divs, spans), add a getText method
        code += `  /**\n`;
        code += `   * Get the text content of ${element.name}\n`;
        code += `   * @returns {Promise<string>}\n`;
        code += `   */\n`;
        code += `  async get${methodSuffix}Text() {\n`;
        code += `    return await this.${propName}.textContent();\n`;
        code += `  }\n\n`;
        break;
    }

    // Add visibility check for all elements
    code += `  /**\n`;
    code += `   * Check if ${element.name} is visible\n`;
    code += `   * @returns {Promise<boolean>}\n`;
    code += `   */\n`;
    code += `  async is${methodSuffix}Visible() {\n`;
    code += `    return await this.${propName}.isVisible();\n`;
    code += `  }\n\n`;
  }

  // Close class
  code += `}\n\n`;
  code += `module.exports = { ${className} };\n`;

  return code;
}

// ═══════════════════════════════════════════════════════════════════════════════
// LOCATOR BUILDER
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Builds the best Playwright locator for a TOSCA element.
 *
 * PRIORITY ORDER (best to worst):
 * 1. ID selector         → page.locator('#elementId')     — Most reliable
 * 2. Role + Name         → page.getByRole('button', ...)  — Accessible
 * 3. Text content        → page.getByText('...')          — Human-readable
 * 4. CSS Class           → page.locator('.className')     — Fallback
 * 5. Placeholder         → page.getByPlaceholder('...')   — For inputs
 *
 * @param {Object} element - Parsed element from TSU module
 * @returns {string} Playwright locator code string
 */
function buildLocator(element) {
  const { locators, elementType, toscaType } = element;

  // Strategy 1: Use ID (most reliable)
  if (locators.id) {
    return `this.page.locator('#${locators.id}')`;
  }

  // Strategy 2: Use Role-based locator for buttons and links
  if (elementType === 'button' && locators.text) {
    return `this.page.getByRole('button', { name: '${escapeString(locators.text)}' })`;
  }
  if (elementType === 'link' && locators.text) {
    return `this.page.getByRole('link', { name: '${escapeString(locators.text)}' })`;
  }
  if (elementType === 'heading' && locators.tag) {
    return `this.page.getByRole('heading')`;
  }

  // Strategy 3: Use placeholder for input fields
  if (locators.placeholder && (elementType === 'input' || elementType === 'textarea')) {
    return `this.page.getByPlaceholder('${escapeString(locators.placeholder)}')`;
  }

  // Strategy 4: Use text content
  if (locators.text) {
    return `this.page.getByText('${escapeString(locators.text)}')`;
  }

  // Strategy 5: Use CSS class
  if (locators.class) {
    return `this.page.locator('.${locators.class.split(' ')[0]}')`;
  }

  // Fallback: Use a combination
  return `this.page.locator('[data-testid="${toCamelCase(element.name)}"]')`;
}

// ═══════════════════════════════════════════════════════════════════════════════
// UTILITY FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Converts PascalCase/snake_case to camelCase
 */
function toCamelCase(str) {
  return str.charAt(0).toLowerCase() + str.slice(1);
}

/**
 * Escapes single quotes in strings for JavaScript output
 */
function escapeString(str) {
  return str.replace(/'/g, "\\'");
}

module.exports = { generatePageObject };
