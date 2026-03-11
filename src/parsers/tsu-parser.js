/**
 * ╔══════════════════════════════════════════════════════════════╗
 * ║                   TSU File Parser                            ║
 * ║                                                              ║
 * ║  Reads a TOSCA .TSU (XML) file and converts it into a       ║
 * ║  clean JSON structure for further processing.                ║
 * ╚══════════════════════════════════════════════════════════════╝
 *
 * WHAT THIS FILE DOES:
 * ────────────────────
 * 1. Reads the .TSU XML file from disk
 * 2. Parses the XML into a JavaScript object
 * 3. Extracts three main sections:
 *    - MODULES    → UI element definitions (become Page Objects)
 *    - TEST DATA  → Data sets used in tests
 *    - TEST CASES → Test scenarios with steps
 * 4. Returns a clean, normalized JSON structure
 *
 * TSU FILE STRUCTURE:
 * ───────────────────
 * <TestSheet>
 *   <Modules>           ← Pages/screens of the app
 *     <Module>          ← One page (e.g., LoginPage)
 *       <ModuleAttribute>  ← One UI element (e.g., UsernameField)
 *         <Property>    ← Element locator (id, class, text, etc.)
 *   <TestData>          ← Test data sets
 *     <DataSet>         ← Named group of parameters
 *       <Parameter>     ← Key-value pair
 *   <TestCases>         ← Test scenarios
 *     <TestCase>        ← One test case
 *       <TestSteps>     ← Steps in the test
 *         <TestStep>    ← Single action (click, fill, verify, etc.)
 */

const { XMLParser } = require('fast-xml-parser');
const fs = require('fs-extra');
const path = require('path');

// ─── XML Parser Configuration ────────────────────────────────────────────────
const parserOptions = {
  ignoreAttributes: false,       // We need attributes like Name, Value, etc.
  attributeNamePrefix: '@_',     // Prefix for XML attributes
  textNodeName: '#text',         // Name for text content
  isArray: (tagName) => {        // These tags should always be arrays
    return [
      'Module', 'ModuleAttribute', 'Property',
      'DataSet', 'Parameter',
      'TestCase', 'TestStep', 'ActionDetail'
    ].includes(tagName);
  }
};

/**
 * Main parser function - reads .TSU file and returns structured JSON
 *
 * @param {string} filePath - Absolute path to the .TSU file
 * @returns {Object} Parsed data with modules, testData, testCases
 */
async function parseTSU(filePath) {
  // Read the file
  const xmlContent = await fs.readFile(filePath, 'utf-8');

  // Parse XML → JavaScript object
  const parser = new XMLParser(parserOptions);
  const xmlObj = parser.parse(xmlContent);

  // The root element is <TestSheet>
  const testSheet = xmlObj.TestSheet;

  if (!testSheet) {
    throw new Error(
      'Invalid .TSU file: Could not find <TestSheet> root element.\n' +
      'Make sure this is a valid TOSCA .TSU export file.'
    );
  }

  // Extract metadata
  const metadata = {
    name: testSheet['@_Name'] || 'UnknownSuite',
    version: testSheet['@_Version'] || 'Unknown',
    exportDate: testSheet['@_ExportDate'] || 'Unknown',
  };

  // Parse each section
  const modules = parseModules(testSheet.Modules);
  const testData = parseTestData(testSheet.TestData);
  const testCases = parseTestCases(testSheet.TestCases, testData);

  return {
    metadata,
    modules,
    testData,
    testCases
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// MODULE PARSER
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Parses the <Modules> section of the TSU file.
 * Each Module becomes a Page Object in Playwright.
 *
 * INPUT (XML):
 *   <Module Name="LoginPage" TechnicalType="HtmlDocument">
 *     <Attribute Name="Url" Value="https://..." />
 *     <ModuleAttribute Name="UsernameField" TechnicalType="HtmlInputText">
 *       <Property Name="id" Value="username" />
 *
 * OUTPUT (JSON):
 *   {
 *     name: "LoginPage",
 *     url: "https://...",
 *     elements: [
 *       { name: "UsernameField", type: "input", locators: { id: "username" } }
 *     ]
 *   }
 */
function parseModules(modulesNode) {
  if (!modulesNode || !modulesNode.Module) return [];

  const modules = ensureArray(modulesNode.Module);

  return modules.map((mod) => {
    // Get the page URL if defined
    const urlAttr = mod.Attribute;
    let url = '';
    if (urlAttr) {
      const attrs = ensureArray(urlAttr);
      const urlEntry = attrs.find(a => a['@_Name'] === 'Url');
      if (urlEntry) url = urlEntry['@_Value'] || '';
    }

    // Parse all UI elements in this module
    const elements = parseModuleAttributes(mod.ModuleAttribute);

    return {
      name: mod['@_Name'] || 'UnknownModule',
      technicalType: mod['@_TechnicalType'] || '',
      url,
      elements
    };
  });
}

/**
 * Parses ModuleAttributes (UI elements) within a Module.
 * Converts TOSCA technical types to Playwright-friendly types.
 */
function parseModuleAttributes(attrs) {
  if (!attrs) return [];
  const attributes = ensureArray(attrs);

  return attributes.map((attr) => {
    const properties = parseProperties(attr.Property);
    const toscaType = attr['@_TechnicalType'] || '';

    return {
      name: attr['@_Name'] || 'UnknownElement',
      toscaType,
      elementType: mapToscaTypeToHtml(toscaType),  // e.g., "input", "button"
      locators: properties  // { id: "username", class: "form-input", ... }
    };
  });
}

/**
 * Parses Property elements into a simple key-value object.
 * Properties contain the locator information for UI elements.
 */
function parseProperties(propsNode) {
  if (!propsNode) return {};
  const props = ensureArray(propsNode);

  const result = {};
  props.forEach((prop) => {
    const name = prop['@_Name'];
    const value = prop['@_Value'];
    if (name && value) {
      result[name] = value;
    }
  });
  return result;
}

/**
 * Maps TOSCA technical types to simple HTML element types.
 * This helps generate the right Playwright locator strategies.
 */
function mapToscaTypeToHtml(toscaType) {
  const typeMap = {
    'HtmlInputText': 'input',
    'HtmlInputPassword': 'input',
    'HtmlInputCheckbox': 'checkbox',
    'HtmlInputRadio': 'radio',
    'HtmlButton': 'button',
    'HtmlLink': 'link',
    'HtmlDiv': 'div',
    'HtmlSpan': 'span',
    'HtmlHeading': 'heading',
    'HtmlTable': 'table',
    'HtmlSelect': 'select',
    'HtmlTextArea': 'textarea',
    'HtmlImage': 'image',
    'HtmlDocument': 'page',
  };
  return typeMap[toscaType] || 'element';
}

// ═══════════════════════════════════════════════════════════════════════════════
// TEST DATA PARSER
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Parses the <TestData> section of the TSU file.
 *
 * INPUT (XML):
 *   <DataSet Name="ValidCredentials">
 *     <Parameter Name="Username" Value="testuser@example.com" />
 *
 * OUTPUT (JSON):
 *   { name: "ValidCredentials", parameters: { Username: "testuser@example.com" } }
 */
function parseTestData(testDataNode) {
  if (!testDataNode || !testDataNode.DataSet) return [];

  const dataSets = ensureArray(testDataNode.DataSet);

  return dataSets.map((ds) => {
    const params = {};
    if (ds.Parameter) {
      const parameters = ensureArray(ds.Parameter);
      parameters.forEach((p) => {
        params[p['@_Name']] = p['@_Value'];
      });
    }

    return {
      name: ds['@_Name'] || 'UnknownDataSet',
      parameters: params
    };
  });
}

// ═══════════════════════════════════════════════════════════════════════════════
// TEST CASE PARSER
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Parses the <TestCases> section of the TSU file.
 * Resolves data references like {ValidCredentials.Username} to actual values.
 *
 * INPUT (XML):
 *   <TestCase Name="TC001_Successful_Login" Priority="High">
 *     <TestSteps>
 *       <TestStep Order="1" Module="LoginPage" Action="Navigate">
 *         <ActionDetail Type="Navigate" Target="Url" />
 *
 * OUTPUT (JSON):
 *   {
 *     name: "TC001_Successful_Login",
 *     priority: "High",
 *     steps: [
 *       { order: 1, module: "LoginPage", action: "Navigate", ... }
 *     ]
 *   }
 */
function parseTestCases(testCasesNode, testData) {
  if (!testCasesNode || !testCasesNode.TestCase) return [];

  const testCases = ensureArray(testCasesNode.TestCase);

  // Build a lookup map for test data: { "ValidCredentials.Username": "testuser@..." }
  const dataLookup = buildDataLookup(testData);

  return testCases.map((tc) => {
    const steps = parseTestSteps(tc.TestSteps, dataLookup);

    return {
      name: tc['@_Name'] || 'UnknownTestCase',
      description: tc['@_Description'] || '',
      priority: tc['@_Priority'] || 'Medium',
      status: tc['@_Status'] || 'Active',
      steps
    };
  });
}

/**
 * Parses test steps and resolves data references.
 */
function parseTestSteps(testStepsNode, dataLookup) {
  if (!testStepsNode || !testStepsNode.TestStep) return [];

  const steps = ensureArray(testStepsNode.TestStep);

  return steps.map((step) => {
    // Parse the action detail
    let actionType = '';
    let target = '';
    let value = '';

    if (step.ActionDetail) {
      const details = ensureArray(step.ActionDetail);
      const detail = details[0]; // Usually just one
      actionType = detail['@_Type'] || '';
      target = detail['@_Target'] || '';
      value = detail['@_Value'] || '';

      // Resolve data references like {ValidCredentials.Username}
      value = resolveDataReference(value, dataLookup);
    }

    return {
      order: parseInt(step['@_Order'], 10) || 0,
      module: step['@_Module'] || '',
      action: step['@_Action'] || '',
      description: step['@_Description'] || '',
      actionType,
      target,
      value
    };
  });
}

/**
 * Builds a flat lookup map from test data.
 * Converts nested DataSets into "DataSetName.ParameterName" → "value" format.
 *
 * Example:
 *   Input:  [{ name: "ValidCredentials", parameters: { Username: "test@..." } }]
 *   Output: { "ValidCredentials.Username": "test@..." }
 */
function buildDataLookup(testData) {
  const lookup = {};
  testData.forEach((ds) => {
    Object.entries(ds.parameters).forEach(([key, val]) => {
      lookup[`${ds.name}.${key}`] = val;
    });
  });
  return lookup;
}

/**
 * Resolves data reference strings like "{ValidCredentials.Username}"
 * to their actual values from the test data.
 */
function resolveDataReference(value, dataLookup) {
  if (!value) return value;

  // Match {DataSetName.ParameterName} pattern
  return value.replace(/\{([^}]+)\}/g, (match, key) => {
    return dataLookup[key] || match;  // Return original if not found
  });
}

// ═══════════════════════════════════════════════════════════════════════════════
// UTILITY FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Ensures a value is always an array.
 * XML parsers sometimes return a single object instead of an array
 * when there's only one child element.
 */
function ensureArray(val) {
  if (!val) return [];
  return Array.isArray(val) ? val : [val];
}

module.exports = { parseTSU };
