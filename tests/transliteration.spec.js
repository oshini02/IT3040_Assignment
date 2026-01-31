const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

function normalize(s) {
  return (s ?? '')
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .trim();
}

test('Run all transliteration scenarios and record Pass/Fail', async ({ page }) => {
  test.setTimeout(5 * 60 * 1000);

  fs.mkdirSync('out', { recursive: true });

  const cases = JSON.parse(
    fs.readFileSync(path.join('data', 'testcases.json'), 'utf-8')
  );

  await page.goto('https://www.swifttranslator.com/', {
    waitUntil: 'domcontentloaded'
  });

  const inputBox = page.locator('textarea');
  const outputBox = page.locator('div').filter({ hasText: /.+/ }).first();

  const results = [];

  for (const tc of cases) {
    await inputBox.fill('');

    if (tc.input.length >= 120) {
      await inputBox.fill(tc.input);
    } else {
      await inputBox.type(tc.input, { delay: 2 });
    }

    await expect(outputBox).toBeVisible({ timeout: 10000 });
    await expect(outputBox).not.toHaveText('', { timeout: 10000 });

    const actual = await outputBox.innerText();

    const expN = normalize(tc.expected);
    const actN = normalize(actual);

    const pass =
      tc.len_type === 'L'
        ? actN.includes(expN.slice(0, 50))
        : expN === actN || actN.includes(expN);

    results.push({
      id: tc.id,
      name: tc.name,
      input: tc.input,
      expected: tc.expected,
      actual,
      status: pass ? 'Pass' : 'Fail',
      issue: pass
        ? 'Converted as expected.'
        : 'Mismatch between expected and actual output.'
    });
  }

  fs.writeFileSync(
    'out/case-results.json',
    JSON.stringify(results, null, 2)
  );
});
