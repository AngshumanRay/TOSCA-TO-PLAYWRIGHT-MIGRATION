# 📖 Complete Step-by-Step Guide: TOSCA to Playwright Migration

## For Absolute Beginners — No Technical Knowledge Required!

---

## 📌 Table of Contents

1. [What is This Tool?](#1-what-is-this-tool)
2. [What is TOSCA?](#2-what-is-tosca)
3. [What is Playwright?](#3-what-is-playwright)
4. [Why Migrate from TOSCA to Playwright?](#4-why-migrate-from-tosca-to-playwright)
5. [Prerequisites — What You Need Before Starting](#5-prerequisites--what-you-need-before-starting)
6. [Installation — Setting Up the Tool](#6-installation--setting-up-the-tool)
7. [Getting Your .TSU File from TOSCA](#7-getting-your-tsu-file-from-tosca)
8. [Running the Migration — Step by Step](#8-running-the-migration--step-by-step)
9. [Understanding What Was Generated](#9-understanding-what-was-generated)
10. [How the Conversion Actually Works (Behind the Scenes)](#10-how-the-conversion-actually-works-behind-the-scenes)
11. [Running Your New Playwright Tests](#11-running-your-new-playwright-tests)
12. [Post-Migration Checklist](#12-post-migration-checklist)
13. [Troubleshooting Common Issues](#13-troubleshooting-common-issues)
14. [Glossary — Terms Explained Simply](#14-glossary--terms-explained-simply)

---

## 1. What is This Tool?

Imagine you have a **recipe book written in French** (TOSCA), and you need it translated to **English** (Playwright) so a new chef (your team) can use it.

This tool is that **translator**. You give it your TOSCA test file (`.TSU`), and it automatically creates a brand-new Playwright test project — complete with organized files, proper structure, and readable code.

```
  YOUR TOSCA FILE (.TSU)          THIS TOOL           PLAYWRIGHT PROJECT
┌──────────────────────┐    ┌──────────────────┐    ┌──────────────────────┐
│                      │    │                  │    │ ✅ Page Objects      │
│  XML format with     │───▶│  Reads, parses,  │───▶│ ✅ Test Files        │
│  modules, test data, │    │  and generates   │    │ ✅ Test Data          │
│  and test cases      │    │  code            │    │ ✅ Config Files       │
│                      │    │                  │    │ ✅ Ready to Run!      │
└──────────────────────┘    └──────────────────┘    └──────────────────────┘
```

---

## 2. What is TOSCA?

**Tricentis TOSCA** is a commercial software testing tool used by many companies. Here's what you need to know:

| TOSCA Term | What It Means (Simple) |
|------------|----------------------|
| **Module** | A representation of one screen/page of your website (e.g., "Login Page", "Cart Page") |
| **ModuleAttribute** | A single UI element on that page (e.g., "Username Field", "Login Button") |
| **TechnicalType** | What kind of element it is (text box, button, link, checkbox, etc.) |
| **Test Case** | A test scenario — a sequence of actions to verify something works |
| **Test Step** | One action within a test (e.g., "Click the Login button") |
| **Test Data / DataSet** | The actual values used in tests (e.g., username = "john@test.com") |
| **.TSU File** | An XML export file from TOSCA containing all of the above |

**Think of it like this:**
- A **Module** = a page in a book (Login Page, Home Page)
- A **ModuleAttribute** = specific words on that page (the username box, the submit button)
- A **Test Case** = instructions like "Turn to page 5, read paragraph 3, verify it says X"

---

## 3. What is Playwright?

**Playwright** is a free, open-source tool by Microsoft for automated browser testing. It can:
- Open a web browser automatically
- Click buttons, type text, navigate pages
- Check if things appear correctly
- Take screenshots and record videos of tests

| Playwright Term | What It Means (Simple) |
|----------------|----------------------|
| **Page Object** | A JavaScript file representing one page of your website (same idea as TOSCA Module!) |
| **Locator** | Instructions to find a UI element (like "find the element with id=username") |
| **Spec File** | A test file containing one or more test scenarios |
| **Assertion** | A check — "I expect this button to be visible" |
| **`page.goto(url)`** | Open a web page |
| **`element.fill(text)`** | Type text into a field |
| **`element.click()`** | Click a button or link |
| **`expect(el).toBeVisible()`** | Verify something is visible on screen |

---

## 4. Why Migrate from TOSCA to Playwright?

| Aspect | TOSCA | Playwright |
|--------|-------|-----------|
| **Cost** | Expensive commercial license | 100% free and open-source |
| **Speed** | Slower execution | Very fast parallel execution |
| **Browsers** | Limited browser support | Chrome, Firefox, Safari, Edge |
| **CI/CD** | Complex integration | Easy integration with any CI tool |
| **Community** | Small community | Huge open-source community |
| **Flexibility** | GUI-only workflow | Code-based (full control) |
| **Learning** | Proprietary knowledge | Industry-standard JavaScript skills |

---

## 5. Prerequisites — What You Need Before Starting

### You Need These Installed on Your Computer:

#### 1️⃣ Node.js (the engine that runs JavaScript)

**Check if you have it:**
Open Terminal (Mac) or Command Prompt (Windows) and type:
```bash
node --version
```
If you see a version number like `v18.17.0`, you're good! ✅

**If NOT installed:**
1. Go to https://nodejs.org
2. Download the **LTS** version (the one on the left, labeled "Recommended")
3. Run the installer — click Next, Next, Next, Finish
4. Restart your terminal and check again with `node --version`

#### 2️⃣ A Code Editor (optional but helpful)

Download **VS Code** (free): https://code.visualstudio.com

#### 3️⃣ Your .TSU File

This is the file exported from TOSCA containing your test cases. If you don't have one, this tool includes a sample file to try with!

---

## 6. Installation — Setting Up the Tool

### Step 1: Open your Terminal

| Operating System | How to Open Terminal |
|-----------------|---------------------|
| **Mac** | Press `Cmd + Space`, type "Terminal", press Enter |
| **Windows** | Press `Win + R`, type "cmd", press Enter |
| **VS Code** | Press `` Ctrl + ` `` (backtick key, above Tab) |

### Step 2: Navigate to the Project Folder

```bash
cd /path/to/TOSCA-TO-PLAYWRIGHT
```

Replace `/path/to/` with wherever the project folder is. For example:
```bash
cd ~/Documents/TOSCA-TO-PLAYWRIGHT
```

### Step 3: Install Dependencies

```bash
npm install
```

**What this does:** Downloads the helper libraries this tool needs. You'll see a progress bar and then a success message. This only needs to be done **once**.

Expected output:
```
added 60 packages in 5s
```

✅ **Installation complete!**

---

## 7. Getting Your .TSU File from TOSCA

If you already have a `.TSU` file, skip to Step 8!

### How to Export a .TSU File from TOSCA Commander:

1. **Open** Tricentis TOSCA Commander
2. **Navigate** to your test case folder in the workspace tree
3. **Right-click** on the folder or test case you want to export
4. Select **"Export Subset"** or **"Export"**
5. In the dialog:
   - Choose **XML format**
   - Select what to include (Modules, Test Cases, Test Data)
   - Choose a save location
6. **Save** with a `.tsu` extension

### If You Don't Have TOSCA:

No worries! A sample file is included:
```
samples/sample-ecommerce.tsu
```

This sample simulates an e-commerce website with 5 test cases:
1. 🔐 Successful Login
2. ❌ Failed Login (invalid credentials)
3. 🔍 Search and Add to Cart
4. 🛒 Complete Checkout
5. 🚪 User Logout

---

## 8. Running the Migration — Step by Step

### Option A: Interactive Mode (Easiest — Recommended!)

```bash
npm run convert
```

The tool will ask you simple questions:

```
📂 Where is your .TSU file?  → Type the path or press Enter for sample
📁 Where should I save?       → Type output folder name or press Enter for "output"
🌐 Base URL of your app?      → Type your website URL or press Enter
💾 Save intermediate JSON?    → Press Enter (Yes is recommended)
```

**That's it!** The tool does the rest.

### Option B: One-Line Command

```bash
npm run convert:sample
```

This converts the included sample file automatically. No questions asked.

### Option C: Custom Command with Options

```bash
node src/index.js --input /path/to/your-file.tsu --output my-tests
```

### What You'll See:

```
╔══════════════════════════════════════════════════════════════════╗
║   🎭  TOSCA  →  Playwright Migration Tool                       ║
╚══════════════════════════════════════════════════════════════════╝

✔ Step 1/3: .TSU file found ✓
✔ Step 2/3: Parsed successfully ✓
  ├── Modules found:    5
  ├── Test Cases found: 5
  └── Data Sets found:  5
  💾 JSON saved: output/intermediate/parsed-tsu.json
✔ Step 3/3: Playwright project generated ✓
  ├── Page Objects:  5
  ├── Test Files:    5
  ├── Test Data:     1
  └── Config Files:  3

╔══════════════════════════════════════════════════════════════════╗
║  ✅ Migration Complete!                                          ║
╚══════════════════════════════════════════════════════════════════╝
```

---

## 9. Understanding What Was Generated

After migration, open the `output/` folder. Here's what each file/folder is:

```
output/
├── 📁 pages/                          ← PAGE OBJECTS (one per app screen)
│   ├── LoginPage.page.js             ← Login screen elements & actions
│   ├── HomePage.page.js              ← Home screen elements & actions
│   ├── ProductPage.page.js           ← Product screen elements & actions
│   ├── CartPage.page.js              ← Cart screen elements & actions
│   └── CheckoutPage.page.js          ← Checkout screen elements & actions
│
├── 📁 tests/                          ← TEST FILES (one per test case)
│   ├── TC001_Successful_Login.spec.js
│   ├── TC002_Failed_Login_Invalid_Credentials.spec.js
│   ├── TC003_Search_And_Add_To_Cart.spec.js
│   ├── TC004_Complete_Checkout.spec.js
│   └── TC005_User_Logout.spec.js
│
├── 📁 test-data/                      ← DATA FILES
│   └── test-data.json                ← All test data (usernames, passwords, etc.)
│
├── 📁 intermediate/                   ← INTERMEDIATE FILES
│   └── parsed-tsu.json              ← Your TSU converted to JSON (for review)
│
├── 📄 playwright.config.js           ← Settings (browser, timeout, URL, etc.)
├── 📄 package.json                   ← Project info and dependencies
└── 📄 MIGRATION_REPORT.md           ← Report of what was converted
```

### Let's Look at Each Type of Generated File:

---

### 📄 Page Object File (e.g., `LoginPage.page.js`)

**What is a Page Object?**
Think of it as a **map of a page**. It knows:
- Where every element is on the page (locators)
- How to interact with each element (actions)

**Before (TOSCA Module — XML):**
```xml
<Module Name="LoginPage">
  <ModuleAttribute Name="UsernameField" TechnicalType="HtmlInputText">
    <Property Name="id" Value="username" />
  </ModuleAttribute>
  <ModuleAttribute Name="LoginButton" TechnicalType="HtmlButton">
    <Property Name="id" Value="btn-login" />
  </ModuleAttribute>
</Module>
```

**After (Playwright Page Object — JavaScript):**
```javascript
class LoginPage {
  constructor(page) {
    this.page = page;
    this.url = 'https://demo-store.example.com/login';
  }

  // Find the username field on the page
  get usernameField() {
    return this.page.locator('#username');
  }

  // Find the login button on the page
  get loginButton() {
    return this.page.locator('#btn-login');
  }

  // Open the login page
  async navigate() {
    await this.page.goto(this.url);
  }

  // Type text into the username field
  async fillUsernameField(value) {
    await this.usernameField.fill(value);
  }

  // Click the login button
  async clickLoginButton() {
    await this.loginButton.click();
  }
}
```

**The mapping:**
| TOSCA (Before) | Playwright (After) | What It Does |
|---------------|-------------------|--------------|
| `Module Name="LoginPage"` | `class LoginPage` | Represents the login page |
| `ModuleAttribute Name="UsernameField"` | `get usernameField()` | Finds the username field |
| `Property Name="id" Value="username"` | `this.page.locator('#username')` | Locates by ID |
| `TechnicalType="HtmlButton"` | `async clickLoginButton()` | Generated click method |

---

### 📄 Test File (e.g., `TC001_Successful_Login.spec.js`)

**Before (TOSCA Test Case — XML):**
```xml
<TestCase Name="TC001_Successful_Login">
  <TestSteps>
    <TestStep Order="1" Module="LoginPage" Action="Navigate" />
    <TestStep Order="2" Module="LoginPage" Action="Input">
      <ActionDetail Type="Fill" Target="UsernameField" Value="testuser@example.com" />
    </TestStep>
    <TestStep Order="3" Module="LoginPage" Action="Click">
      <ActionDetail Type="Click" Target="LoginButton" />
    </TestStep>
    <TestStep Order="4" Module="HomePage" Action="Verify">
      <ActionDetail Type="VerifyVisible" Target="WelcomeMessage" />
    </TestStep>
  </TestSteps>
</TestCase>
```

**After (Playwright Test — JavaScript):**
```javascript
const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage.page');
const { HomePage } = require('../pages/HomePage.page');

test.describe('Successful Login', () => {
  let loginPage;
  let homePage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    homePage = new HomePage(page);
  });

  test('Verify user can login with valid credentials', async ({ page }) => {
    // Step 1: Open the login page
    await loginPage.navigate();

    // Step 2: Enter valid username
    await loginPage.fillUsernameField('testuser@example.com');

    // Step 3: Enter valid password
    await loginPage.fillPasswordField('Test@12345');

    // Step 4: Click the login button
    await loginPage.clickLoginButton();

    // Step 5: Verify welcome message is displayed
    await expect(homePage.welcomeMessage).toBeVisible();
  });
});
```

**The mapping:**
| TOSCA Step | Playwright Code | Plain English |
|-----------|----------------|---------------|
| `Action="Navigate"` | `await loginPage.navigate()` | Open the login page in browser |
| `Type="Fill" Target="UsernameField"` | `await loginPage.fillUsernameField(...)` | Type the username into the box |
| `Type="Click" Target="LoginButton"` | `await loginPage.clickLoginButton()` | Click the login button |
| `Type="VerifyVisible" Target="WelcomeMessage"` | `await expect(...).toBeVisible()` | Check that welcome message shows up |

---

### 📄 Test Data File (`test-data.json`)

**Before (TOSCA Data — XML):**
```xml
<DataSet Name="ValidCredentials">
  <Parameter Name="Username" Value="testuser@example.com" />
  <Parameter Name="Password" Value="Test@12345" />
</DataSet>
```

**After (JSON):**
```json
{
  "ValidCredentials": {
    "Username": "testuser@example.com",
    "Password": "Test@12345"
  }
}
```

---

## 10. How the Conversion Actually Works (Behind the Scenes)

Here's the full journey of your data, explained in 3 phases:

### 🔵 Phase 1: PARSE — Reading the .TSU File

```
📄 .TSU File (XML)
       │
       ▼
┌─────────────────────────────────────────┐
│           TSU PARSER                     │
│  (src/parsers/tsu-parser.js)            │
│                                          │
│  1. Read the XML file from disk          │
│  2. Parse XML tags into JavaScript       │
│  3. Extract <Modules> section            │
│     → For each Module, get:              │
│        - Name (e.g., "LoginPage")        │
│        - URL (e.g., "/login")            │
│        - All ModuleAttributes            │
│          - Element name                  │
│          - Element type                  │
│          - Locator properties (id, etc.) │
│  4. Extract <TestData> section           │
│     → For each DataSet, get:             │
│        - Name (e.g., "ValidCredentials") │
│        - All Parameters (key=value)      │
│  5. Extract <TestCases> section          │
│     → For each TestCase, get:            │
│        - Name, Description, Priority     │
│        - All TestSteps with:             │
│          - Action type (Fill/Click/etc.) │
│          - Target element                │
│          - Value (with data resolved)    │
│                                          │
│  6. Resolve data references:             │
│     {ValidCredentials.Username}          │
│     becomes "testuser@example.com"       │
└─────────────────────────────────────────┘
       │
       ▼
📄 Clean JSON Object
```

### 🟢 Phase 2: TRANSFORM — The Intermediate JSON

The parser outputs a clean JSON structure. This is saved as `intermediate/parsed-tsu.json` so you can review it.

```json
{
  "metadata": {
    "name": "ECommerce_Regression_Suite",
    "version": "16.0"
  },
  "modules": [
    {
      "name": "LoginPage",
      "url": "https://demo-store.example.com/login",
      "elements": [
        {
          "name": "UsernameField",
          "toscaType": "HtmlInputText",
          "elementType": "input",
          "locators": { "id": "username" }
        }
      ]
    }
  ],
  "testData": [ ... ],
  "testCases": [ ... ]
}
```

### 🟡 Phase 3: GENERATE — Creating Playwright Code

```
📄 Clean JSON Object
       │
       ▼
┌─────────────────────────────────────────┐
│       PLAYWRIGHT GENERATOR               │
│  (src/generators/)                       │
│                                          │
│  For each MODULE in JSON:                │
│  ┌─────────────────────────────────────┐ │
│  │ PAGE OBJECT GENERATOR               │ │
│  │                                     │ │
│  │ 1. Create class with module name    │ │
│  │ 2. For each element:               │ │
│  │    → Generate locator (getter)      │ │
│  │    → Pick best strategy:            │ │
│  │      #id > role > text > class      │ │
│  │    → Generate action method:        │ │
│  │      input → fill()                 │ │
│  │      button → click()              │ │
│  │      checkbox → check()            │ │
│  │      display → getText()           │ │
│  │ 3. Add navigate() if URL exists     │ │
│  │ 4. Add isVisible() for each element │ │
│  └─────────────────────────────────────┘ │
│                                          │
│  For each TEST CASE in JSON:             │
│  ┌─────────────────────────────────────┐ │
│  │ TEST GENERATOR                      │ │
│  │                                     │ │
│  │ 1. Add imports for used pages       │ │
│  │ 2. Create test.describe() block     │ │
│  │ 3. Add beforeEach for page setup    │ │
│  │ 4. For each step:                   │ │
│  │    Navigate → page.goto()           │ │
│  │    Fill     → element.fill()        │ │
│  │    Click    → element.click()       │ │
│  │    Verify   → expect().toBeVisible()│ │
│  │ 5. Add comments for each step       │ │
│  └─────────────────────────────────────┘ │
│                                          │
│  Also generates:                         │
│  → playwright.config.js                  │
│  → package.json                          │
│  → MIGRATION_REPORT.md                   │
│  → test-data.json                        │
└─────────────────────────────────────────┘
       │
       ▼
📁 Complete Playwright Project (Ready to Run!)
```

### Locator Strategy — How Elements Are Found

The tool picks the **best** way to find each element on the page:

```
PRIORITY (Best → Worst):

1️⃣  ID Selector       →  page.locator('#username')
    Most reliable. If element has an id, we use it.

2️⃣  Role + Name       →  page.getByRole('button', { name: 'Sign In' })
    Accessible and human-readable. Used for buttons & links.

3️⃣  Placeholder Text  →  page.getByPlaceholder('Enter your email')
    Great for input fields with placeholder text.

4️⃣  Text Content      →  page.getByText('Welcome')
    Finds by visible text. Good for labels and messages.

5️⃣  CSS Class         →  page.locator('.error-message')
    Fallback when nothing better is available.
```

---

## 11. Running Your New Playwright Tests

### Step 1: Go to the Output Folder

```bash
cd output
```

### Step 2: Install Playwright Dependencies

```bash
npm install
```

### Step 3: Install Browsers

```bash
npx playwright install
```

This downloads Chromium, Firefox, and WebKit browsers. Takes a minute or two.

### Step 4: Run the Tests

**Run all tests:**
```bash
npx playwright test
```

**Run in headed mode (see the browser):**
```bash
npx playwright test --headed
```

**Run with visual UI (interactive dashboard):**
```bash
npx playwright test --ui
```

**Run a specific test:**
```bash
npx playwright test tests/TC001_Successful_Login.spec.js
```

**Debug a test (step through it):**
```bash
npx playwright test --debug
```

### Step 5: View the Test Report

```bash
npx playwright show-report
```

This opens a beautiful HTML report in your browser showing pass/fail results.

---

## 12. Post-Migration Checklist

After running the converter, here's what you should review and potentially update:

### ✅ Must Do

| # | Task | Where | Why |
|---|------|-------|-----|
| 1 | **Update Base URL** | `playwright.config.js` → `use.baseURL` | Point to your real application URL |
| 2 | **Update Test Data** | `test-data/test-data.json` | Ensure usernames, passwords, etc. are correct |
| 3 | **Run Tests Once** | Terminal: `npx playwright test` | See which tests pass and which need fixes |

### 🔧 May Need To Do

| # | Task | When | How |
|---|------|------|-----|
| 4 | **Fix Locators** | If elements can't be found | Update selectors in `pages/*.page.js` |
| 5 | **Add Waits** | If page loads slowly | Add `await page.waitForLoadState()` |
| 6 | **Add Auth Setup** | If login is needed for most tests | Create a shared auth setup file |
| 7 | **Enable More Browsers** | If you need cross-browser testing | Uncomment Firefox/WebKit in config |

### 🚀 Nice To Do

| # | Task | Benefit |
|---|------|---------|
| 8 | Set up CI/CD | Auto-run tests on every code change |
| 9 | Add custom assertions | More specific test validations |
| 10 | Add API testing | Test backend alongside UI |

---

## 13. Troubleshooting Common Issues

### ❌ "File not found" Error

```
✖ Step 1/3: File not found: /path/to/file.tsu
```

**Fix:** Check the file path. Make sure:
- The file exists at that location
- The file ends with `.tsu` or `.TSU`
- You're using the correct path (try full path like `/Users/you/Desktop/file.tsu`)

---

### ❌ "Invalid .TSU file" Error

```
✖ Failed to parse .TSU file
Invalid .TSU file: Could not find <TestSheet> root element.
```

**Fix:** Your file might not be a valid TOSCA export. Check that:
- The file is XML format
- It has a `<TestSheet>` root element
- It was exported from TOSCA Commander (not another format)

---

### ❌ "npm: command not found"

**Fix:** Node.js is not installed. Go to https://nodejs.org and install it.

---

### ❌ Tests Fail with "Element not found"

**Fix:** The locators might need updating. Open the page object file (e.g., `pages/LoginPage.page.js`) and check the locators match your actual application.

Use Playwright's code generator to find correct locators:
```bash
npx playwright codegen https://your-app-url.com
```

---

### ❌ Tests Fail with "Timeout"

**Fix:** Your application might load slowly. In `playwright.config.js`, increase the timeout:
```javascript
timeout: 60000,  // 60 seconds instead of 30
```

---

## 14. Glossary — Terms Explained Simply

| Term | Simple Explanation |
|------|-------------------|
| **Node.js** | A program that runs JavaScript on your computer (not in a browser) |
| **npm** | A tool that downloads and installs JavaScript packages (comes with Node.js) |
| **Terminal** | The text-based interface where you type commands |
| **XML** | A structured text format using tags like `<tag>value</tag>` |
| **JSON** | A simpler structured text format using `{ "key": "value" }` |
| **Page Object Model (POM)** | A design pattern where each app page has its own file with elements and actions |
| **Locator** | Instructions to find a specific element on a web page |
| **Selector** | The actual text used to find an element (e.g., `#username`, `.btn-login`) |
| **Assertion** | A check in a test — "I expect this thing to be true" |
| **Spec File** | A test file (short for "specification") |
| **Headed Mode** | Running tests with the browser visible on screen |
| **Headless Mode** | Running tests with the browser hidden (faster, used in CI/CD) |
| **CI/CD** | Automated systems that run tests whenever code changes |
| **Dependencies** | Libraries/packages that this tool needs to work |
| **`async/await`** | JavaScript keywords that mean "wait for this action to finish" |
| **`describe`** | Groups related tests together |
| **`test`** | Defines a single test scenario |
| **`expect`** | Starts an assertion — "I expect that..." |
| **`.toBeVisible()`** | "...this element is visible on the page" |
| **`.fill(text)`** | Type text into an input field |
| **`.click()`** | Click on a button, link, or other element |
| **`.goto(url)`** | Navigate the browser to a URL |

---

## 🎉 You're Done!

You've successfully migrated from TOSCA to Playwright. Here's what you accomplished:

```
✅ Parsed your TOSCA .TSU file
✅ Converted all Modules to Page Objects
✅ Converted all Test Cases to Playwright Tests
✅ Organized test data into JSON format
✅ Generated a complete, ready-to-run project
```

**Next Steps:**
1. Update the base URL and test data for your real application
2. Run the tests and fix any locator issues
3. Start adding new tests directly in Playwright!

---

*This guide was generated by the TOSCA to Playwright Migration Tool.*
*For questions or issues, refer to the README.md file.*
