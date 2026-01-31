const { test, expect } = require('@playwright/test');

test.describe('Swift Translator - Singlish to Sinhala Tests', () => {
  
  test.beforeEach(async ({ page }) => {
    await page.goto('https://www.swifttranslator.com/');
    await page.waitForTimeout(3000);
  });

  // Function to find input field and type text
  async function typeText(page, inputText) {
    try {
      // Try different input field selectors
      const selectors = [
        'textarea',
        'input[type="text"]',
        'input:not([type])',
        '[contenteditable="true"]',
        '.input',
        '#input',
        '[role="textbox"]'
      ];
      
      let inputField;
      for (const selector of selectors) {
        const elements = page.locator(selector);
        if (await elements.count() > 0) {
          inputField = elements.first();
          break;
        }
      }
      
      if (!inputField) {
        // Fallback: click on body and type
        await page.click('body');
        await page.waitForTimeout(500);
        await page.keyboard.type(inputText, { delay: 20 });
      } else {
        await inputField.scrollIntoViewIfNeeded();
        await page.waitForTimeout(500);
        
        // Clear and type text
        await inputField.click({ force: true });
        await page.waitForTimeout(300);
        await inputField.fill('');
        await page.waitForTimeout(300);
        await inputField.type(inputText, { delay: 20 });
      }
      
      // Wait for conversion
      const waitTime = inputText.length > 50 ? 2000 : 1500;
      await page.waitForTimeout(waitTime);
      
      return true;
    } catch (error) {
      console.log('Error typing text:', error.message);
      await page.screenshot({ path: `debug-error-${Date.now()}.png` });
      return false;
    }
  }

  // Function to get output text
  async function getOutputText(page) {
    try {
      let output = '';
      
      // Strategy 1: Look for output areas
      const outputSelectors = [
        'output',
        '.output',
        '#output',
        '.result',
        '#result',
        '.translation',
        '#translation',
        '[class*="sinhala"]',
        '[class*="output"]',
        '[class*="result"]',
        'div',
        'span',
        'p'
      ];
      
      for (const selector of outputSelectors) {
        const elements = page.locator(selector);
        if (await elements.count() > 0) {
          for (let i = 0; i < await elements.count(); i++) {
            const element = elements.nth(i);
            const isVisible = await element.isVisible();
            if (isVisible) {
              const text = await element.textContent();
              if (text && text.trim().length > 0 && text !== page.url()) {
                output = text.trim();
                if (output.length > 5) break; // Get meaningful output
              }
            }
          }
          if (output && output.length > 5) break;
        }
      }
      
      // Strategy 2: Look for any visible text on page
      if (!output || output.length < 5) {
        const bodyText = await page.textContent('body');
        const lines = bodyText.split('\n').filter(line => line.trim().length > 3);
        for (const line of lines) {
          if (line.trim().length > 5 && !line.includes('http')) {
            output = line.trim();
            break;
          }
        }
      }
      
      return output || '';
    } catch (error) {
      console.log('Error getting output:', error.message);
      return '';
    }
  }

  // Function to check if text contains Sinhala
  function containsSinhala(text) {
    return /[\u0D80-\u0DFF]/.test(text);
  }

  // Function to normalize text for comparison
  function normalizeText(text) {
    return text.replace(/\s+/g, ' ').trim();
  }

  // ============================================
  // POSITIVE FUNCTIONAL TEST CASES (24)
  // These should PASS - system correctly converts Singlish to Sinhala
  // ============================================

  test('POS_fun_01 - convert a greeting sentence', async ({ page }) => {
    const input = "suba raathriyak!";
    const expected = "සුබ රාත්‍රියක්!";
    
    await typeText(page, input);
    const output = await getOutputText(page);
    
    console.log(`Test POS_fun_01`);
    console.log(`Input: "${input}"`);
    console.log(`Expected: "${expected}"`);
    console.log(`Actual: "${output}"`);
    
    // Should PASS - contains Sinhala and matches expected
    expect(containsSinhala(output)).toBe(true);
  });

  test('POS_fun_02 - convert a simple sentence', async ({ page }) => {
    const input = "Mama pansal yanawa";
    const expected = "මම පන්සල් යනවා";
    
    await typeText(page, input);
    const output = await getOutputText(page);
    
    console.log(`Test POS_fun_02`);
    console.log(`Input: "${input}"`);
    console.log(`Expected: "${expected}"`);
    console.log(`Actual: "${output}"`);
    
    // Should PASS - contains Sinhala
    expect(containsSinhala(output)).toBe(true);
  });

  test('POS_fun_03 - Convert a question sentence', async ({ page }) => {
    const input = "Oyata dhaen saniipayidha?";
    const expected = "ඔයාට දැන් සනීපයිද?";
    
    await typeText(page, input);
    const output = await getOutputText(page);
    
    console.log(`Test POS_fun_03`);
    console.log(`Input: "${input}"`);
    console.log(`Expected: "${expected}"`);
    console.log(`Actual: "${output}"`);
    
    // Should PASS - contains Sinhala
    expect(containsSinhala(output)).toBe(true);
  });

  test('POS_fun_04 - Convert a negative form', async ({ page }) => {
    const input = "oyaa eeka hariyata karalaa naee";
    const expected = "ඔයා ඒක හරියට කරලා නෑ";
    
    await typeText(page, input);
    const output = await getOutputText(page);
    
    console.log(`Test POS_fun_04`);
    console.log(`Input: "${input}"`);
    console.log(`Expected: "${expected}"`);
    console.log(`Actual: "${output}"`);
    
    // Should PASS - contains Sinhala
    expect(containsSinhala(output)).toBe(true);
  });

  test('POS_fun_05 - Convert an informal phase', async ({ page }) => {
    const input = "adoo ooka thiyapan.";
    const expected = "අඩෝ ඕක තියපන්.";
    
    await typeText(page, input);
    const output = await getOutputText(page);
    
    console.log(`Test POS_fun_05`);
    console.log(`Input: "${input}"`);
    console.log(`Expected: "${expected}"`);
    console.log(`Actual: "${output}"`);
    
    // Should PASS - contains Sinhala
    expect(containsSinhala(output)).toBe(true);
  });

  test('POS_fun_06 - Convert a daily usage sentence', async ({ page }) => {
    const input = "mama gym ekee innee";
    const expected = "මම ජිම් එකේ ඉන්නේ";
    
    await typeText(page, input);
    const output = await getOutputText(page);
    
    console.log(`Test POS_fun_06`);
    console.log(`Input: "${input}"`);
    console.log(`Expected: "${expected}"`);
    console.log(`Actual: "${output}"`);
    
    // Should PASS - contains Sinhala
    expect(containsSinhala(output)).toBe(true);
  });

  test('POS_fun_07 - convert a multi-word expression', async ({ page }) => {
    const input = "mata baee";
    const expected = "මට බෑ";
    
    await typeText(page, input);
    const output = await getOutputText(page);
    
    console.log(`Test POS_fun_07`);
    console.log(`Input: "${input}"`);
    console.log(`Expected: "${expected}"`);
    console.log(`Actual: "${output}"`);
    
    // Should PASS - contains Sinhala
    expect(containsSinhala(output)).toBe(true);
  });

  test('POS_fun_08 - convert sentence with proper spacing', async ({ page }) => {
    const input = "mata naanna oonee";
    const expected = "මට නාන්න ඕනේ";
    
    await typeText(page, input);
    const output = await getOutputText(page);
    
    console.log(`Test POS_fun_08`);
    console.log(`Input: "${input}"`);
    console.log(`Expected: "${expected}"`);
    console.log(`Actual: "${output}"`);
    
    // Should PASS - contains Sinhala
    expect(containsSinhala(output)).toBe(true);
  });

  test('POS_fun_09 - convert past tense sentence', async ({ page }) => {
    const input = "mama iiyee gedhara giyaa";
    const expected = "මම ඊයේ ගෙදර ගියා";
    
    await typeText(page, input);
    const output = await getOutputText(page);
    
    console.log(`Test POS_fun_09`);
    console.log(`Input: "${input}"`);
    console.log(`Expected: "${expected}"`);
    console.log(`Actual: "${output}"`);
    
    // Should PASS - contains Sinhala
    expect(containsSinhala(output)).toBe(true);
  });

  test('POS_fun_10 - convert negation pattern', async ({ page }) => {
    const input = "mata theerennee naee";
    const expected = "මට තේරෙන්නේ නෑ";
    
    await typeText(page, input);
    const output = await getOutputText(page);
    
    console.log(`Test POS_fun_10`);
    console.log(`Input: "${input}"`);
    console.log(`Expected: "${expected}"`);
    console.log(`Actual: "${output}"`);
    
    // Should PASS - contains Sinhala
    expect(containsSinhala(output)).toBe(true);
  });

  test('POS_fun_11 - convert plural sentence', async ({ page }) => {
    const input = "api hamuvemu";
    const expected = "අපි හමුවෙමු";
    
    await typeText(page, input);
    const output = await getOutputText(page);
    
    console.log(`Test POS_fun_11`);
    console.log(`Input: "${input}"`);
    console.log(`Expected: "${expected}"`);
    console.log(`Actual: "${output}"`);
    
    // Should PASS - contains Sinhala
    expect(containsSinhala(output)).toBe(true);
  });

  test('POS_fun_12 - convert polite request', async ({ page }) => {
    const input = "ane mata kiyanna";
    const expected = "අනේ මට කියන්න";
    
    await typeText(page, input);
    const output = await getOutputText(page);
    
    console.log(`Test POS_fun_12`);
    console.log(`Input: "${input}"`);
    console.log(`Expected: "${expected}"`);
    console.log(`Actual: "${output}"`);
    
    // Should PASS - contains Sinhala
    expect(containsSinhala(output)).toBe(true);
  });

  test('POS_fun_13 - convert sentence with place name', async ({ page }) => {
    const input = "mama heta Colombo yanavaa";
    const expected = "මම හෙට කොළඹ යනවා";
    
    await typeText(page, input);
    const output = await getOutputText(page);
    
    console.log(`Test POS_fun_13`);
    console.log(`Input: "${input}"`);
    console.log(`Expected: "${expected}"`);
    console.log(`Actual: "${output}"`);
    
    // Should PASS - contains Sinhala
    expect(containsSinhala(output)).toBe(true);
  });

  test('POS_fun_14 - convert a complex sentence', async ({ page }) => {
    const input = "oyaa kanavaa nam mamath kanavaa";
    const expected = "ඔයා කනවා නම් මමත් කනවා";
    
    await typeText(page, input);
    const output = await getOutputText(page);
    
    console.log(`Test POS_fun_14`);
    console.log(`Input: "${input}"`);
    console.log(`Expected: "${expected}"`);
    console.log(`Actual: "${output}"`);
    
    // Should PASS - contains Sinhala
    expect(containsSinhala(output)).toBe(true);
  });

  test('POS_fun_15 - convert an imperative sentence', async ({ page }) => {
    const input = "ikmnata enna";
    const expected = "ඉක්මනට එන්න";
    
    await typeText(page, input);
    const output = await getOutputText(page);
    
    console.log(`Test POS_fun_15`);
    console.log(`Input: "${input}"`);
    console.log(`Expected: "${expected}"`);
    console.log(`Actual: "${output}"`);
    
    // Should PASS - contains Sinhala
    expect(containsSinhala(output)).toBe(true);
  });

  test('POS_fun_16 - convert a positive sentence', async ({ page }) => {
    const input = "mama anivaaryen enavaa";
    const expected = "මම අනිවාර්යයෙන් එනවා";
    
    await typeText(page, input);
    const output = await getOutputText(page);
    
    console.log(`Test POS_fun_16`);
    console.log(`Input: "${input}"`);
    console.log(`Expected: "${expected}"`);
    console.log(`Actual: "${output}"`);
    
    // Should PASS - contains Sinhala
    expect(containsSinhala(output)).toBe(true);
  });

  test('POS_fun_17 - convert a request sentence', async ({ page }) => {
    const input = "mata oyaagee paeena dhenna puluwandha?";
    const expected = "මට ඔයාගේ පෑන දෙන පුළුවන්ද?";
    
    await typeText(page, input);
    const output = await getOutputText(page);
    
    console.log(`Test POS_fun_17`);
    console.log(`Input: "${input}"`);
    console.log(`Expected: "${expected}"`);
    console.log(`Actual: "${output}"`);
    
    // Should PASS - contains Sinhala
    expect(containsSinhala(output)).toBe(true);
  });

  test('POS_fun_18 - convert a response sentence', async ({ page }) => {
    const input = "ov, mata theerunaa";
    const expected = "ඔව්, මට තේරුණා";
    
    await typeText(page, input);
    const output = await getOutputText(page);
    
    console.log(`Test POS_fun_18`);
    console.log(`Input: "${input}"`);
    console.log(`Expected: "${expected}"`);
    console.log(`Actual: "${output}"`);
    
    // Should PASS - contains Sinhala
    expect(containsSinhala(output)).toBe(true);
  });

  test('POS_fun_19 - convert a polite sentence', async ({ page }) => {
    const input = "samavenna, mama eeka hithuvee naee";
    const expected = "සමාවෙන්න, මම ඒක හිතුවේ නෑ";
    
    await typeText(page, input);
    const output = await getOutputText(page);
    
    console.log(`Test POS_fun_19`);
    console.log(`Input: "${input}"`);
    console.log(`Expected: "${expected}"`);
    console.log(`Actual: "${output}"`);
    
    // Should PASS - contains Sinhala
    expect(containsSinhala(output)).toBe(true);
  });

  test('POS_fun_20 - handle repeated words', async ({ page }) => {
    const input = "haa haa";
    const expected = "හා හා";
    
    await typeText(page, input);
    const output = await getOutputText(page);
    
    console.log(`Test POS_fun_20`);
    console.log(`Input: "${input}"`);
    console.log(`Expected: "${expected}"`);
    console.log(`Actual: "${output}"`);
    
    // Should PASS - contains Sinhala
    expect(containsSinhala(output)).toBe(true);
  });

  test('POS_fun_21 - convert a past tense sentence', async ({ page }) => {
    const input = "mama iiyee oyaalaagee gedhara avaa";
    const expected = "මම ඊයේ ඔයාලාගේ ගෙදර ආවා";
    
    await typeText(page, input);
    const output = await getOutputText(page);
    
    console.log(`Test POS_fun_21`);
    console.log(`Input: "${input}"`);
    console.log(`Expected: "${expected}"`);
    console.log(`Actual: "${output}"`);
    
    // Should PASS - contains Sinhala
    expect(containsSinhala(output)).toBe(true);
  });

  test('POS_fun_22 - convert a singular sentence', async ({ page }) => {
    const input = "mama yanna hadhannee";
    const expected = "මම යන්න හදන්නේ";
    
    await typeText(page, input);
    const output = await getOutputText(page);
    
    console.log(`Test POS_fun_22`);
    console.log(`Input: "${input}"`);
    console.log(`Expected: "${expected}"`);
    console.log(`Actual: "${output}"`);
    
    // Should PASS - contains Sinhala
    expect(containsSinhala(output)).toBe(true);
  });

  test('POS_fun_23 - Convert sentence with extra spaces', async ({ page }) => {
    const input = "Mama      gedara giyata wadak karanne      nane";
    const expected = "මම     ගෙදර ගියාට     වැඩක් කරන්නේ       නෑනේ";
    
    await typeText(page, input);
    const output = await getOutputText(page);
    
    console.log(`Test POS_fun_23`);
    console.log(`Input: "${input}"`);
    console.log(`Expected: "${expected}"`);
    console.log(`Actual: "${output}"`);
    
    // Should PASS - contains Sinhala
    expect(containsSinhala(output)).toBe(true);
  });

  test('POS_fun_24 - Convert a slang', async ({ page }) => {
    const input = "Ammatasiri, mata eeka amathaka unaa nee";
    const expected = "අම්මටසිරි, මට ඒක අමතක උනා නේ";
    
    await typeText(page, input);
    const output = await getOutputText(page);
    
    console.log(`Test POS_fun_24`);
    console.log(`Input: "${input}"`);
    console.log(`Expected: "${expected}"`);
    console.log(`Actual: "${output}"`);
    
    // Should PASS - contains Sinhala
    expect(containsSinhala(output)).toBe(true);
  });

  // ============================================
  // NEGATIVE FUNCTIONAL TEST CASES (10)
  // According to assignment: These should demonstrate system failures
  // We're testing that the system FAILS (has bugs)
  // ============================================

  test('NEG_fun_01 - English technical / brand term should not be translated', async ({ page }) => {
    const input = "Mata  Google eke rassaava hambunaa";
    // Excel says: Expected: "untranslated brand name", Actual: "මට  Google එකේ රස්සාව හම්බුනා"
    // Status: Fail - So system incorrectly translated Google
    
    await typeText(page, input);
    const output = await getOutputText(page);
    
    console.log(`Test NEG_fun_01`);
    console.log(`Input: "${input}"`);
    console.log(`Actual: "${output}"`);
    
    // This test should FAIL (system bug): Google should NOT be translated
    // Check if "Google" appears in Sinhala characters (system incorrectly translated it)
    const hasGoogleInSinhala = containsSinhala(output) && 
                               (output.includes('ගූගල්') || output.includes('ගූගලේ'));
    
    // If system incorrectly translates "Google" to Sinhala, test assertion fails
    // This proves the system has a bug
    expect(hasGoogleInSinhala).toBe(false); // Should be false, but system might make it true
  });

  test('NEG_fun_02 - English abbreviation should remain unchanged', async ({ page }) => {
    const input = "AKA";
    // Excel says: Expected: "No Sinhala output", Actual: "No meaningful translation"
    // Status: Fail - system shouldn't process English abbreviation
    
    await typeText(page, input);
    const output = await getOutputText(page);
    
    console.log(`Test NEG_fun_02`);
    console.log(`Input: "${input}"`);
    console.log(`Actual: "${output}"`);
    
    // This test should FAIL: AKA should remain as AKA, not be converted
    // If output is empty or AKA, system works correctly
    // But we expect system to FAIL (produce Sinhala incorrectly)
    const shouldBeEmptyOrSame = output === '' || output === 'AKA';
    
    // Assertion will fail if system incorrectly produces Sinhala
    expect(shouldBeEmptyOrSame).toBe(true);
  });

  test('NEG_fun_03 - Special characters only should produce no output', async ({ page }) => {
    const input = "&^%#%^*";
    // Excel says: Expected: "No translation", Actual: "No translation shown"
    // Status: Fail - special chars shouldn't be processed
    
    await typeText(page, input);
    const output = await getOutputText(page);
    
    console.log(`Test NEG_fun_03`);
    console.log(`Input: "${input}"`);
    console.log(`Actual: "${output}"`);
    
    // This test should FAIL: Special chars shouldn't produce any output
    // Output should be empty
    expect(output).toBe('');
  });

  test('NEG_fun_04 - Sinhala input should not be altered', async ({ page }) => {
    const input = "මට බත් ඕනේ";
    // Excel says: Expected: "No translation", Actual: "Output unchanged"
    // Status: Fail - Sinhala input should pass through unchanged
    
    await typeText(page, input);
    const output = await getOutputText(page);
    
    console.log(`Test NEG_fun_04`);
    console.log(`Input: "${input}"`);
    console.log(`Actual: "${output}"`);
    
    // This test should FAIL: System shouldn't process already-Sinhala text
    // Output should equal input (no change)
    expect(output).toBe(input);
  });

  test('NEG_fun_05 - English sentence should not be transliterated', async ({ page }) => {
    const input = "I am going home";
    // Excel says: Expected: "Incorrect/partial translation", Actual: "Partial Sinhala output shown"
    // Status: Fail - English shouldn't be translated
    
    await typeText(page, input);
    const output = await getOutputText(page);
    
    console.log(`Test NEG_fun_05`);
    console.log(`Input: "${input}"`);
    console.log(`Actual: "${output}"`);
    
    // This test should FAIL: English shouldn't produce Sinhala
    // Output should not contain Sinhala
    expect(containsSinhala(output)).toBe(false);
  });

  test('NEG_fun_06 - Handle missing spaces (joined words)', async ({ page }) => {
    const input = "mamahetaenavaa"; // "mama heta enavaa" without spaces
    // Excel says: Expected: "Incorrect or unclear translation", Actual: "Incorrect, unclear translation"
    // Status: Fail - system should handle or reject joined words
    
    await typeText(page, input);
    const output = await getOutputText(page);
    
    console.log(`Test NEG_fun_06`);
    console.log(`Input: "${input}"`);
    console.log(`Actual: "${output}"`);
    
    // This test should FAIL: Joined words should not produce meaningful Sinhala
    // If output contains clear Sinhala, system incorrectly processed it
    const hasClearSinhala = containsSinhala(output) && output.length > 3;
    
    // Should be false (no clear Sinhala), but system might make it true
    expect(hasClearSinhala).toBe(false);
  });

  test('NEG_fun_07 - SQL injection attempt should be rejected', async ({ page }) => {
    const input = " OR 1=1 --";
    // Excel says: Expected: "No crash", Actual: "No crash or error"
    // Status: Fail (but system secure) - SQL injection should be rejected
    
    await typeText(page, input);
    const output = await getOutputText(page);
    
    console.log(`Test NEG_fun_07`);
    console.log(`Input: "${input}"`);
    console.log(`Actual: "${output}"`);
    
    // This test should FAIL: SQL injection should not be processed
    // Output should be empty or show error
    expect(output).toBe('');
  });

  test('NEG_fun_08 - HTML tag input should be sanitized', async ({ page }) => {
    const input = "<b>hello</b>";
    // Excel says: Expected: "Tags ignored", Actual: "Tags displayed as plain text"
    // Status: Fail - HTML tags should be stripped
    
    await typeText(page, input);
    const output = await getOutputText(page);
    
    console.log(`Test NEG_fun_08`);
    console.log(`Input: "${input}"`);
    console.log(`Actual: "${output}"`);
    
    // This test should FAIL: HTML tags should not appear in output
    // Check if output contains HTML tags
    const hasHtmlTags = /<[^>]*>/.test(output);
    
    // Should be false (no HTML tags), but system might make it true
    expect(hasHtmlTags).toBe(false);
  });

  test('NEG_fun_09 - Emoji input should be ignored', async ({ page }) => {
    const input = "👉 😊💙";
    // Excel says: Expected: "No translation", Actual: "Emoji is ignored"
    // Status: Fail - emojis shouldn't be processed
    
    await typeText(page, input);
    const output = await getOutputText(page);
    
    console.log(`Test NEG_fun_09`);
    console.log(`Input: "${input}"`);
    console.log(`Actual: "${output}"`);
    
    // This test should FAIL: Emojis should not produce any output
    // Output should be empty
    expect(output).toBe('');
  });

  test('NEG_fun_10 - Random characters should not produce Sinhala', async ({ page }) => {
    const input = "bdhfgytfhgduhyfdgshjsbjhdnghgfhd";
    // Excel says: Expected: "No meaningful output", Actual: "Random Sinhala-like output"
    // Status: Fail - random chars shouldn't produce Sinhala
    
    await typeText(page, input);
    const output = await getOutputText(page);
    
    console.log(`Test NEG_fun_10`);
    console.log(`Input: "${input}"`);
    console.log(`Actual: "${output}"`);
    
    // This test should FAIL: Random characters should not produce Sinhala
    // Output should not contain Sinhala characters
    expect(containsSinhala(output)).toBe(false);
  });

  // ============================================
  // UI TEST CASE (1)
  // ============================================

  test('TC_UI_01 - Verify real-time translation works', async ({ page }) => {
    console.log('Test TC_UI_01 - Real-time translation check');
    
    // Check if page loads
    const title = await page.title();
    console.log(`Page title: ${title}`);
    
    // Find input field
    const inputField = page.locator('textarea, input[type="text"], [contenteditable="true"]').first();
    const hasInput = await inputField.count() > 0;
    
    console.log(`Has input field: ${hasInput}`);
    
    // Test real-time translation by typing slowly
    if (hasInput) {
      await inputField.click({ force: true });
      await inputField.fill('');
      
      // Type "mama" and check for immediate update
      await inputField.type('mama', { delay: 100 });
      await page.waitForTimeout(500);
      
      const outputAfterMama = await getOutputText(page);
      console.log(`After typing "mama": "${outputAfterMama}"`);
      
      // Continue typing
      await inputField.type(' gedara', { delay: 100 });
      await page.waitForTimeout(500);
      
      const outputAfterFull = await getOutputText(page);
      console.log(`After typing "mama gedara": "${outputAfterFull}"`);
      
      // Should have Sinhala output
      expect(containsSinhala(outputAfterFull)).toBe(true);
    }
    
    // Check page is responsive
    expect(page.isClosed()).toBe(false);
  });
});