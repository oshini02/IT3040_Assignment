import { execSync } from 'node:child_process';

console.log('Running Playwright tests...');
execSync('npx playwright test', { stdio: 'inherit' });
console.log('Test execution completed.');
