import { expect, test } from '@playwright/test';

test('loops the transparent pilot in front of the skyline', async ({ page }) => {
  await page.goto('/');
  const player = page.locator('video');
  await expect(player).toHaveAttribute('data-playing', 'true');
  const result = await player.evaluate((v: HTMLVideoElement) => {
    const c = document.createElement('canvas');
    const ctx = c.getContext('2d')!;
    ctx.drawImage(v, 0, 0, 100, 100);
    return {
      playing: !v.paused && v.muted && v.autoplay && v.loop && v.playsInline && !v.controls,
      transparent: ctx.getImageData(0, 0, 1, 1).data[3],
      opaque: ctx.getImageData(44, 32, 1, 1).data[3],
      length: v.duration,
    };
  });
  expect(result).toEqual({ playing: true, transparent: 0, opaque: 255, length: 8 });
  await page.getByRole('link', { name: /new location/i }).click();
  await expect(page).toHaveURL(/#locations$/);
  await expect(player).toHaveJSProperty('paused', true);
  await page.getByRole('button', { name: 'Previous location' }).click();
  await expect(page.getByRole('heading', { name: 'The Drift' })).toBeVisible();
  await page.getByRole('button', { name: 'Next location' }).click();
  await expect(page.getByRole('heading', { name: 'Halcyon City' })).toBeVisible();
  await page.getByRole('button', { name: 'Show Ion Tunnel' }).click();
  await expect(page.getByRole('button', { name: 'Show Ion Tunnel' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
});

test('uses the still on phones with reduced motion and exposes compact navigation', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const media: string[] = [];
  page.on('request', (req) => {
    if (req.url().endsWith('.webm')) media.push(req.url());
  });
  await page.goto('/');
  await expect(page.locator('.pilot img')).toHaveCSS('opacity', '1');
  await page.getByRole('button', { name: 'Open navigation' }).click();
  const nav = page.getByRole('navigation', { name: 'Main' });
  await nav.getByRole('button', { name: 'News' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Open navigation' }).click();
  await nav.getByRole('link', { name: 'About us' }).click();
  await expect(page).toHaveURL(/#universe$/);
  await expect(nav).toBeHidden();
  expect(media).toHaveLength(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test('keeps the gallery and controls inside the viewport on tablets', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  for (const [width, height] of [
    [744, 1133],
    [820, 1180],
    [1024, 768],
  ]) {
    await page.setViewportSize({ width, height });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    const bounds = await page.getByRole('button', { name: 'Show The Drift' }).boundingBox();
    expect(bounds!.x + bounds!.width).toBeLessThan(width);
  }
});

test('keeps the transparent still when the clip fails', async ({ page }) => {
  await page.route('**/pilot.webm', (route) => route.abort());
  const failed = page.waitForEvent('requestfailed', (req) => req.url().endsWith('pilot.webm'));
  await page.goto('/');
  await failed;
  await expect(page.locator('.pilot img')).toHaveCSS('opacity', '1');
  await expect(page.locator('video')).toHaveCSS('opacity', '0');
});

test('submits private forms and persists a public post across reloads', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const dialog = page.getByRole('dialog');
  for (const email of ['pilot@example.com', 'PILOT@example.com']) {
    await page.getByRole('button', { name: 'Join to beta' }).click();
    await dialog.getByLabel('Email address').fill(email);
    await dialog.getByRole('button', { name: 'Join beta list' }).click();
    await expect(dialog.getByRole('status')).toContainText('on the beta list');
    await dialog.getByRole('button', { name: 'Close' }).click();
  }
  await page.getByRole('button', { name: 'Contact' }).click();
  await dialog.getByLabel('Email address').fill('pilot@example.com');
  await dialog.getByLabel('Message').fill('Private inquiry');
  await dialog.getByRole('button', { name: 'Send message' }).click();
  await expect(dialog.getByRole('status')).toContainText('saved for the team');
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Join the community' }).click();
  await dialog.getByLabel('Call sign').fill('Racer-01');
  await dialog.getByLabel('Post', { exact: true }).fill('Meet at the skyway.');
  await dialog.getByRole('button', { name: 'Post to forum' }).click();
  await expect(dialog.getByText('Meet at the skyway.')).toBeVisible();
  await page.reload();
  await page.getByRole('navigation', { name: 'Main' }).getByRole('button', { name: 'Forum' }).click();
  await expect(dialog.getByText('Meet at the skyway.')).toBeVisible();
  await expect(dialog).not.toContainText('Private inquiry');
  await expect(dialog).not.toContainText('pilot@example.com');
});
