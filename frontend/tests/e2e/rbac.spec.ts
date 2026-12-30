import { expect, test } from '@playwright/test';
import { seedPreferences, signIn } from './support/app';

test.describe('RBAC modals and the 403 page', () => {
  test.beforeEach(async ({ page }) => {
    await seedPreferences(page, 'dark', 'tr');
    await signIn(page);
  });

  test('opens the 403 page for a private room without permission and returns', async ({
    page,
  }) => {
    await page.getByText('yonetim-kurulu', { exact: true }).first().click();

    await expect(page).toHaveURL(/#\/forbidden\?room=yonetim-kurulu/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Bu Gizli Odaya Erişim Yetkiniz Yok',
    );
    await expect(page.getByText('Talep edilen oda: yonetim-kurulu')).toBeVisible();

    await page.getByRole('button', { name: 'Yetkili Odalara Dön' }).click();
    await expect(page).toHaveURL(/#\/workspace/);
  });

  test('opens the create room modal and closes it with Escape', async ({ page }) => {
    await page.getByRole('button', { name: 'Yeni Oda' }).first().click();
    const dialog = page.getByRole('dialog', { name: 'Yeni Oda Oluştur' });
    await expect(dialog).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
  });

  test('opens the room members modal from the header', async ({ page }) => {
    await page.getByRole('button', { name: 'Üyeleri Yönet' }).click();
    await expect(page.getByRole('dialog', { name: 'Oda Üyeleri' })).toBeVisible();
  });
});
