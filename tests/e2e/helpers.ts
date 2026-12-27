import type { Page } from '@playwright/test';
import { LESSONS } from '../../src/content/curriculum';

export const textOf = (id: string) => (LESSONS.find((l) => l.id === id)?.prompts ?? []).join('');
export const field = (page: Page) => page.getByRole('textbox', { name: 'Typing area' });
export async function guest(page: Page) {
  await page.goto('/');
  await page.getByRole('button', { name: 'Play as a guest' }).click();
}
export async function lesson(page: Page, id: string, text = textOf(id)) {
  await page.goto(`/#lesson-${id}`);
  await page.getByRole('button', { name: 'Start typing' }).click();
  await field(page).pressSequentially(text);
}
/** Waits until nothing is being saved, as a person would before closing the page. */
export const saved = (page: Page) => page.waitForFunction(() => document.documentElement.dataset.saving !== 'yes');
