// SPDX-License-Identifier: MPL-2.0

import { test as base } from '@playwright/test';
export { expect } from '@playwright/test';

// Defer sample preparation until Play in isolated practice tests.
// Tests for preloading on focus or hover use Playwright directly.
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
