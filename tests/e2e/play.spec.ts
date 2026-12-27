import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { field, guest, lesson, textOf, saved } from './helpers';

test('a new learner finishes a lesson, reopens the app and finds it saved; a second profile stays separate', async ({ page }) => {
  await guest(page);
  await page.getByRole('button', { name: 'Start lesson' }).click();
  await page.getByRole('button', { name: 'Start typing' }).click();
  await field(page).pressSequentially('k');
  await expect(page.locator('.note')).toHaveText('That was K. Look for F (left pointing finger).');
  await field(page).pressSequentially(textOf('s0-find'));
  await expect(page.getByRole('heading', { name: 'Finished' })).toBeFocused();
  await expect(page.locator('.figures').first()).toContainText('92.3%');
  await expect(page.locator('.figures').first()).toContainText('170');
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(field(page)).toBeFocused();
  await saved(page);
  await page.reload();
  await page.goto('/');
  await expect(page.locator('.people')).toContainText('170 points');
  await page.getByRole('button', { name: 'Make a profile' }).click();
  await page.getByLabel('Nickname').fill('Sky');
  await page.getByRole('button', { name: 'Create profile' }).click();
  await expect(page.getByRole('link', { name: /Find F and J/ })).toContainText('Not done yet');
});

test('passing a check opens the next stage; a locked stage can be opened early and is marked', async ({ page }) => {
  await guest(page);
  await expect(page.locator('.stages > li').nth(1)).toContainText('Locked');
  await lesson(page, 's0-check');
  await expect(page.getByRole('heading', { name: 'You passed' })).toBeVisible();
  await expect(page.getByText('Home row is open.')).toBeVisible();
  await page.getByRole('button', { name: 'Back to the journey' }).click();
  await page.getByRole('button', { name: /Open this stage anyway: Lower row/ }).click();
  await expect(page.locator('.stages > li').nth(4)).toContainText('Opened early');
  await lesson(page, 's4-vm');
  await page.goto('/#progress');
  await expect(page.locator('table').last()).toContainText('opened early');
});

test('pausing: Escape, Tab, losing focus; typing is ignored until Resume', async ({ page }) => {
  await guest(page);
  await lesson(page, 's0-find', 'ff');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Resume' })).toBeFocused();
  await page.keyboard.type('fff');
  await expect(page.locator('progress')).toHaveJSProperty('value', 2);
  await page.keyboard.press('Enter');
  await expect(field(page)).toBeFocused();
  await page.keyboard.type('f');
  await expect(page.locator('progress')).toHaveJSProperty('value', 3);
  // Tab is never trapped.
  await page.keyboard.press('Tab');
  await expect(field(page)).not.toBeFocused();
  await expect(page.locator('.note')).toContainText('Paused');
});

test('paste, modifiers, arrows, backspace and held keys are not counted', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await guest(page);
  await lesson(page, 's0-find', 'f');
  await page.evaluate(() => navigator.clipboard.writeText('ffjjjfjfjfj'));
  await page.keyboard.press('Control+V');
  await expect(page.locator('.note')).toContainText('Pasting is turned off');
  for (const k of ['Shift', 'ArrowLeft', 'Backspace', 'Enter', 'CapsLock', 'Control']) await page.keyboard.press(k);
  await expect(page.locator('progress')).toHaveJSProperty('value', 1);
  await page.keyboard.down('f');
  await page.keyboard.down('f');
  await page.keyboard.down('f');
  await page.keyboard.up('f');
  await expect(page.locator('progress')).toHaveJSProperty('value', 2);
  await expect(page.locator('.note')).not.toContainText('That was');
});

test('composed text is counted once', async ({ page }) => {
  await guest(page);
  await lesson(page, 's0-find', 'ff');
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Input.imeSetComposition', { text: 'f', selectionStart: 1, selectionEnd: 1 });
  await expect(page.locator('progress')).toHaveJSProperty('value', 2);
  await cdp.send('Input.insertText', { text: 'f' });
  await expect(page.locator('progress')).toHaveJSProperty('value', 3);
  await field(page).pressSequentially('jjj');
  await expect(page.locator('progress')).toHaveJSProperty('value', 6);
});

test('garden and adventure can be played to the end', async ({ page }) => {
  await guest(page);
  const playAll = async () => {
    for (let i = 0; i < 120 && (await field(page).count()); i++) {
      const c = await page.locator('.ch.now').textContent({ timeout: 1000 }).catch(() => null);
      if (c) await field(page).pressSequentially(c === '␣' ? ' ' : c, { timeout: 1000 }).catch(() => undefined);
    }
  };
  await page.getByRole('link', { name: 'Garden' }).click();
  await page.getByRole('button', { name: 'Start planting' }).click();
  await playAll();
  await expect(page.getByRole('heading', { name: 'Finished' })).toBeVisible();
  await page.getByRole('button', { name: 'Keep growing' }).click();
  await expect(page.getByText('2 plants in bloom')).toBeVisible();
  await page.goto('/#adventure');
  await page.getByRole('button', { name: 'Use home row words' }).click();
  await page.getByRole('button', { name: /The lily pond/ }).click();
  await playAll();
  await expect(page.getByRole('heading', { name: 'Finished' })).toBeVisible();
});

test('settings apply and stay; the clock shows only when untimed mode is off', async ({ page }) => {
  await guest(page);
  await page.goto('/#options');
  await page.getByLabel('Untimed mode').uncheck();
  await page.getByLabel('Show the keyboard guide').uncheck();
  await page.getByLabel('High contrast').check();
  await page.getByLabel('Largest').check();
  await saved(page);
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-contrast', 'high');
  await expect(page.locator('html')).toHaveCSS('font-size', '24px');
  await lesson(page, 's0-find', 'f');
  await expect(page.locator('.clock')).toContainText('Gross WPM');
  await expect(page.locator('.keyboard')).toHaveCount(0);
});

test('export, reset with confirmation, then import', async ({ page }) => {
  await guest(page);
  await lesson(page, 's0-find');
  await page.goto('/#options');
  const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Save a copy of this profile' }).click()]);
  const path = await file.path();
  await page.getByRole('button', { name: 'Reset my progress' }).click();
  await expect(page.getByRole('button', { name: 'Keep my progress' })).toBeFocused();
  await page.keyboard.press('Escape');
  await page.goto('/#progress');
  await expect(page.locator('.figures')).toContainText('170');
  await page.goto('/#options');
  await page.getByRole('button', { name: 'Reset my progress' }).click();
  await page.getByRole('button', { name: 'Reset progress', exact: true }).click();
  await page.goto('/#progress');
  await expect(page.locator('.figures')).not.toContainText('170');
  await page.goto('/#options');
  await page.locator('input[type=file]').setInputFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"nope":1}') });
  await expect(page.getByRole('alert')).toContainText('Nothing was changed');
  await page.locator('input[type=file]').setInputFiles(path);
  await page.getByRole('button', { name: 'Replace the ones here' }).click();
  await page.getByRole('button', { name: 'Replace', exact: true }).click();
  await expect(page.getByText('1 profile added.')).toBeVisible();
  await page.goto('/#progress');
  await expect(page.locator('.figures')).toContainText('170');
});

test('a profile is deleted only after confirming', async ({ page }) => {
  await guest(page);
  await page.goto('/#');
  await page.getByRole('button', { name: 'Delete Guest' }).click();
  await page.getByRole('button', { name: 'Keep profile' }).click();
  await expect(page.locator('.people')).toContainText('Guest');
  await page.getByRole('button', { name: 'Delete Guest' }).click();
  await page.getByRole('button', { name: 'Delete profile' }).click();
  await expect(page.locator('.people')).toHaveCount(0);
  await saved(page);
  await page.reload();
  await expect(page.locator('.people')).toHaveCount(0);
});

for (const contrast of [false, true]) {
  test(`automated accessibility scan and 320 px width${contrast ? ', high contrast' : ''}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const scan = async (name: string) => {
      const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
      expect(r.violations.map((v) => `${name}: ${v.id} ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual([]);
      const size = page.viewportSize();
      await page.setViewportSize({ width: 320, height: 700 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth), `${name} is too wide`).toBeLessThanOrEqual(320);
      if (size) await page.setViewportSize(size);
    };
    await page.goto('/');
    await scan('welcome');
    await guest(page);
    if (contrast) { await page.goto('/#options'); await page.getByLabel('High contrast').check(); }
    for (const r of ['map', 'garden', 'adventure', 'options', 'lesson-s0-find']) {
      await page.goto(`/#${r}`);
      await expect(page.locator('h1')).toBeVisible();
      await scan(r);
    }
    await lesson(page, 's0-find', 'fk');
    await scan('typing with a mistake');
    await field(page).pressSequentially(textOf('s0-find').slice(1));
    await scan('results');
    await page.goto('/#progress');
    await scan('progress');
  });
}
