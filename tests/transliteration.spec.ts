import { test } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

type Case = {
  id: string;
  name: string;
  len_type: 'S' | 'M' | 'L';
  input: string;
  expected: string;
  coverage: string[];
  notes: string;
};

function normalize(s: string): string {
  return (s ?? '')
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .trim();
}

test('Run all transliteration scenarios and record Pass/Fail', async ({ page }) => {
  test.setTimeout(5 * 60 * 1000);

  fs.mkdirSync('out', { recursive: true });

  const cases: Case[] = JSON.parse(
    fs.readFileSync(path.join('data', 'testcases.json'), 'utf-8')
  );

  await page.goto('https://www.swifttranslator.com/', {
    waitUntil: 'domcontentloaded'
  });

  const inputBox = page.locator('textarea').nth(0);
  const outputBox = page.locator('textarea').nth(1);

  const results: any[] = [];

  for (const tc of cases) {
    await inputBox.fill('');

    if (tc.input.length >= 120) {
      await inputBox.fill(tc.input);
    } else {
      await inputBox.type(tc.input, { delay: 2 });
    }

    await page.waitForTimeout(350);

    const actual = await outputBox.inputValue();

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
