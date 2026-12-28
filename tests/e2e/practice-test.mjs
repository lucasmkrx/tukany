// SPDX-License-Identifier: MPL-2.0

import { test as base } from '@playwright/test';
export { expect } from '@playwright/test';

// Keep isolated practice tests from downloading the full sound library in
// every new browser context. Background download tests use Playwright directly.
export const test = base.extend({
  context: async ({ context }, use) => {
    await context.addInitScript(() => {
      if (!navigator.connection)
        Object.defineProperty(navigator, 'connection', { value: new EventTarget() });
      Object.defineProperty(navigator.connection, 'saveData', { value: true });
    });
    await use(context);
  },
});
