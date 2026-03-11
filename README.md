# 🎭 TOSCA to Playwright Migration Tool

> **Convert your Tricentis TOSCA `.TSU` files into a fully working Playwright project with Page Object Model (POM) — automatically!**

---

## 🎯 What Does This Tool Do?

This tool takes your TOSCA `.TSU` export file and converts it into:

| TOSCA Concept | Playwright Output |
|--------------|-------------------|
| **Modules** | → Page Object classes (`pages/*.page.js`) |
| **Test Cases** | → Test spec files (`tests/*.spec.js`) |
| **Test Data** | → JSON data files (`test-data/*.json`) |
| **Module Attributes** | → Element locators with best-practice selectors |
| **Test Steps** | → Playwright actions (click, fill, assert, etc.) |

---

## 🚀 Quick Start (3 Steps)

### Step 1: Install Dependencies

```bash
cd TOSCA-TO-PLAYWRIGHT
npm install
```

### Step 2: Run the Converter

**Option A: Interactive Mode (Recommended for beginners)**
```bash
npm run convert
```
This will ask you simple questions and guide you through the process.

**Option B: Command Line Mode**
```bash
npm run convert -- --input your-file.tsu --output output
```

**Option C: Try with the Sample File**
```bash
npm run convert:sample
```

### Step 3: Run Your New Playwright Tests

```bash
cd output
npm install
npx playwright install
npx playwright test
```

---

## 📋 How It Works (Simple Explanation)

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────────┐
│                  │     │                  │     │                     │
│   Your .TSU     │────▶│   Clean JSON     │────▶│  Playwright Project │
│   File (XML)    │     │   (intermediate) │     │  with Page Objects  │
│                  │     │                  │     │                     │
└─────────────────┘     └─────────────────┘     └─────────────────────┘
    STEP 1: Parse         STEP 2: Transform       STEP 3: Generate
```

### Step-by-Step:

1. **PARSE** — Reads your `.TSU` file (which is XML) and extracts:
   - 📄 **Modules** (pages of your app with their UI elements)
   - 📊 **Test Data** (data used in your tests)
   - 🧪 **Test Cases** (your test scenarios with steps)

2. **TRANSFORM** — Converts everything to a clean JSON format (you can review this!)

3. **GENERATE** — Creates a complete Playwright project:
   - Page Object classes with locators and methods
   - Test spec files with proper assertions
   - Configuration files
   - A migration report

---

## 📁 Generated Project Structure

```
output/
├── pages/                          ← Page Object Model classes
│   ├── LoginPage.page.js          ← One file per TOSCA Module
│   ├── HomePage.page.js
│   ├── ProductPage.page.js
│   ├── CartPage.page.js
│   └── CheckoutPage.page.js
├── tests/                          ← Playwright test files
│   ├── TC001_Successful_Login.spec.js
│   ├── TC002_Failed_Login_Invalid_Credentials.spec.js
│   ├── TC003_Search_And_Add_To_Cart.spec.js
│   ├── TC004_Complete_Checkout.spec.js
│   └── TC005_User_Logout.spec.js
├── test-data/                      ← Test data as JSON
│   └── test-data.json
├── intermediate/                   ← The parsed JSON (for review)
│   └── parsed-tsu.json
├── playwright.config.js            ← Playwright settings
├── package.json                    ← Project dependencies
└── MIGRATION_REPORT.md            ← What was converted
```

---

## 🔄 TOSCA to Playwright Concept Mapping

Here's how TOSCA concepts map to Playwright:

| TOSCA | Playwright | Explanation |
|-------|-----------|-------------|
| **Module** | **Page Object class** | Each screen/page of your app |
| **ModuleAttribute** | **Element locator** | A button, input, link, etc. |
| **TechnicalType** | **Locator strategy** | How to find the element (ID, text, role) |
| **TestCase** | **test() block** | A test scenario |
| **TestStep (Navigate)** | `page.goto(url)` | Open a page |
| **TestStep (Fill)** | `element.fill(value)` | Type text into a field |
| **TestStep (Click)** | `element.click()` | Click a button/link |
| **TestStep (VerifyVisible)** | `expect(el).toBeVisible()` | Check element is visible |
| **DataSet** | **JSON data file** | Test data values |

---

## ⚙️ Command Line Options

```
Usage: tosca2pw [options]

Options:
  -i, --input <path>     Path to the .TSU file
  -o, --output <dir>     Output directory (default: "output")
  -b, --base-url <url>   Base URL of the application
  -j, --save-json        Save intermediate JSON file (default: true)
  --interactive           Run in interactive mode
  -h, --help             Display help
  -V, --version          Show version
```

---

## 📝 What is a .TSU File?

A `.TSU` (Test Sheet Unit) file is an XML export from **Tricentis TOSCA Commander**. It contains:

- **Modules** — Definitions of your application's pages and their UI elements
- **Test Data** — Data sets with parameter values used in tests
- **Test Cases** — Test scenarios made up of ordered steps

You can export a `.TSU` file from TOSCA Commander by:
1. Right-click on a Test Case folder → **Export**
2. Choose **XML format**
3. Save as `.tsu` file

---

## 🛠️ After Migration Checklist

After running the converter, you should:

- [ ] ✅ Update `baseURL` in `playwright.config.js` to your real app URL
- [ ] ✅ Review locators in page objects (update if your app uses dynamic IDs)
- [ ] ✅ Update test data values in `test-data/test-data.json`
- [ ] ✅ Run `npx playwright test` and fix any issues
- [ ] ✅ Add custom waits if your app has loading states
- [ ] ✅ Set up CI/CD pipeline

---

## 📌 Sample TSU File

A sample `.TSU` file is included at `samples/sample-ecommerce.tsu` with 5 test cases:

| Test Case | Description |
|-----------|-------------|
| TC001 | Successful Login |
| TC002 | Failed Login with Invalid Credentials |
| TC003 | Search and Add Product to Cart |
| TC004 | Complete Checkout Flow |
| TC005 | User Logout |

---

## ❓ FAQ

**Q: Do I need to know programming?**
A: No! Just run `npm run convert` and follow the prompts. The tool does everything for you.

**Q: What if my TSU file has different structure?**
A: The parser handles various TOSCA export formats. If you encounter issues, check that your file has `<TestSheet>`, `<Modules>`, `<TestData>`, and `<TestCases>` sections.

**Q: Can I customize the generated code?**
A: Absolutely! The generated code is clean and well-commented. Edit any file as needed.

**Q: What browsers are supported?**
A: Chromium (Chrome/Edge), Firefox, and WebKit (Safari). Edit `playwright.config.js` to enable more.

---

## 📜 License

MIT
