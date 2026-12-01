import { test, expect } from '@playwright/test';

const bunName = 'Краторная булка N-200i';
const ingredientName = 'Говяжий метеорит (отбивная)';

test.beforeEach(async ({ page }) => {
  await page.routeFromHAR('tests/hars/ingredients.har', {
    url: 'https://norma.ffapi.ru/api/**',
    notFound: 'abort',
  });

  await page.routeFromHAR('tests/hars/user.har', {
    url: '**/api/auth/user',
    notFound: 'abort',
  });

  await page.routeFromHAR('tests/hars/order.har', {
    url: '**/api/orders',
    notFound: 'abort',
  });

  await page.goto('/');
});

test.describe('add ingredients to constructor works correctly', () => {
  test('ingredients are loaded', async ({ page }) => {
    await expect(page.getByText(bunName, { exact: true })).toBeVisible();
    await expect(page.getByText(ingredientName, { exact: true })).toBeVisible();
  });

  test('bun is added to constructor', async ({ page }) => {
    await expect(page.getByText('Выберите булки')).toHaveCount(2);

    await page
      .locator('li')
      .filter({ hasText: bunName })
      .getByRole('button', { name: 'Добавить' })
      .click();

    await expect(page.getByText(`${bunName} (верх)`)).toBeVisible();
    await expect(page.getByText(`${bunName} (низ)`)).toBeVisible();
    await expect(page.getByText('Выберите булки')).toHaveCount(0);
  });

  test('ingredient is added to constructor', async ({ page }) => {
    await expect(page.getByText('Выберите начинку')).toBeVisible();

    await page
      .locator('li')
      .filter({ hasText: ingredientName })
      .getByRole('button', { name: 'Добавить' })
      .click();

    await expect(page.getByText('Выберите начинку')).toHaveCount(0);
    await expect(page.getByText(ingredientName, { exact: true })).toHaveCount(2);
  });
});

test.describe('ingredient modal works correctly', () => {
  test('modal opens and displays selected ingredient', async ({ page }) => {
    await page.getByText(bunName, { exact: true }).click();

    const modal = page.locator('#modals');

    await expect(modal.getByText('Детали ингредиента')).toBeVisible();
    await expect(modal.getByText(bunName, { exact: true })).toBeVisible();
    await expect(modal.getByText('Калории, ккал')).toBeVisible();
    await expect(modal.getByText('Белки, г')).toBeVisible();
    await expect(modal.getByText('Жиры, г')).toBeVisible();
    await expect(modal.getByText('Углеводы, г')).toBeVisible();
  });

  test('modal closes by close button', async ({ page }) => {
    await page.getByText(bunName, { exact: true }).click();

    const modal = page.locator('#modals');

    await expect(modal.getByText('Детали ингредиента')).toBeVisible();

    await modal.getByRole('button', { name: 'Закрыть' }).click();

    await expect(modal.getByText('Детали ингредиента')).toHaveCount(0);
    await expect(page).toHaveURL('/');
  });

  test('modal closes by overlay click', async ({ page }) => {
    await page.getByText(bunName, { exact: true }).click();

    const modal = page.locator('#modals');

    await expect(modal.getByText('Детали ингредиента')).toBeVisible();

    await modal.locator('[class*="overlay"]').click({
      position: { x: 10, y: 10 },
    });

    await expect(modal.getByText('Детали ингредиента')).toHaveCount(0);
    await expect(page).toHaveURL('/');
  });
});

test.describe('order creation works correctly', () => {
  test('authorized user can create an order', async ({ page }) => {
    await page.context().addCookies([
      {
        name: 'accessToken',
        value: 'test-access-token',
        url: 'http://localhost:4000',
      },
    ]);

    await page.evaluate(() => {
      localStorage.setItem('refreshToken', 'test-refresh-token');
    });

    await page.reload();

    await expect(page.getByText('Тестовый пользователь', { exact: true })).toBeVisible();

    await page
      .locator('li')
      .filter({ hasText: bunName })
      .getByRole('button', { name: 'Добавить' })
      .click();

    await page
      .locator('li')
      .filter({ hasText: ingredientName })
      .getByRole('button', { name: 'Добавить' })
      .click();

    await expect(page.getByText(`${bunName} (верх)`)).toBeVisible();
    await expect(page.getByText(`${bunName} (низ)`)).toBeVisible();

    await expect(page.getByText(ingredientName, { exact: true })).toHaveCount(2);

    await page.getByRole('button', { name: 'Оформить заказ' }).click();

    const modal = page.locator('#modals');

    await expect(modal.getByText('12345', { exact: true })).toBeVisible();

    await expect(modal.getByText('идентификатор заказа')).toBeVisible();

    await expect(page.getByText('Выберите булки')).toHaveCount(2);

    await expect(page.getByText('Выберите начинку')).toBeVisible();

    await expect(page.getByText(ingredientName, { exact: true })).toHaveCount(1);

    await modal.getByRole('button', { name: 'Закрыть' }).click();

    await expect(modal.getByText('идентификатор заказа')).toHaveCount(0);

    await expect(modal.getByText('12345', { exact: true })).toHaveCount(0);

    await expect(page).toHaveURL('/');
  });
});
