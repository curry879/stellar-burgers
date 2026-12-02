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
    const ingredients = page.getByTestId('burger-ingredients');

    await expect(ingredients.getByText(bunName, { exact: true })).toBeVisible();

    await expect(ingredients.getByText(ingredientName, { exact: true })).toBeVisible();
  });

  test('bun is added to constructor', async ({ page }) => {
    const ingredients = page.getByTestId('burger-ingredients');
    const constructor = page.getByTestId('burger-constructor');

    await expect(constructor.getByText('Выберите булки')).toHaveCount(2);

    await ingredients
      .locator('li')
      .filter({ hasText: bunName })
      .getByRole('button', { name: 'Добавить' })
      .click();

    await expect(constructor.getByText(`${bunName} (верх)`)).toBeVisible();
    await expect(constructor.getByText(`${bunName} (низ)`)).toBeVisible();
    await expect(constructor.getByText('Выберите булки')).toHaveCount(0);
  });

  test('ingredient is added to constructor', async ({ page }) => {
    const ingredients = page.getByTestId('burger-ingredients');
    const constructor = page.getByTestId('burger-constructor');

    await expect(constructor.getByText('Выберите начинку')).toBeVisible();

    await ingredients
      .locator('li')
      .filter({ hasText: ingredientName })
      .getByRole('button', { name: 'Добавить' })
      .click();

    await expect(constructor.getByText('Выберите начинку')).toHaveCount(0);

    await expect(constructor.getByText(ingredientName, { exact: true })).toHaveCount(1);

    await expect(constructor.getByText(ingredientName, { exact: true })).toBeVisible();
  });
});

test.describe('ingredient modal works correctly', () => {
  test('modal opens and displays selected ingredient', async ({ page }) => {
    const ingredients = page.getByTestId('burger-ingredients');

    await ingredients.getByText(bunName, { exact: true }).click();

    const modal = page.locator('#modals');

    await expect(modal.getByText('Детали ингредиента')).toBeVisible();
    await expect(modal.getByText(bunName, { exact: true })).toBeVisible();

    const calories = modal.locator('li').filter({ hasText: 'Калории, ккал' });
    const proteins = modal.locator('li').filter({ hasText: 'Белки, г' });
    const fat = modal.locator('li').filter({ hasText: 'Жиры, г' });
    const carbohydrates = modal.locator('li').filter({ hasText: 'Углеводы, г' });

    await expect(calories.getByText('Калории, ккал')).toBeVisible();
    await expect(calories.getByText('420', { exact: true })).toBeVisible();

    await expect(proteins.getByText('Белки, г')).toBeVisible();
    await expect(proteins.getByText('80', { exact: true })).toBeVisible();

    await expect(fat.getByText('Жиры, г')).toBeVisible();
    await expect(fat.getByText('24', { exact: true })).toBeVisible();

    await expect(carbohydrates.getByText('Углеводы, г')).toBeVisible();
    await expect(carbohydrates.getByText('53', { exact: true })).toBeVisible();
  });

  test('modal closes by close button', async ({ page }) => {
    const ingredients = page.getByTestId('burger-ingredients');

    await ingredients.getByText(bunName, { exact: true }).click();

    const modal = page.locator('#modals');

    await expect(modal.getByText('Детали ингредиента')).toBeVisible();

    await modal.getByRole('button', { name: 'Закрыть' }).click();

    await expect(modal.getByText('Детали ингредиента')).toHaveCount(0);
    await expect(page).toHaveURL('/');
  });

  test('modal closes by overlay click', async ({ page }) => {
    const ingredients = page.getByTestId('burger-ingredients');

    await ingredients.getByText(bunName, { exact: true }).click();

    const modal = page.locator('#modals');

    await expect(modal.getByText('Детали ингредиента')).toBeVisible();

    await modal.getByTestId('modal-overlay').click({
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

    const header = page.locator('header');
    const ingredients = page.getByTestId('burger-ingredients');
    const constructor = page.getByTestId('burger-constructor');

    await expect(
      header.getByText('Тестовый пользователь', { exact: true })
    ).toBeVisible();

    await ingredients
      .locator('li')
      .filter({ hasText: bunName })
      .getByRole('button', { name: 'Добавить' })
      .click();

    await ingredients
      .locator('li')
      .filter({ hasText: ingredientName })
      .getByRole('button', { name: 'Добавить' })
      .click();

    await expect(constructor.getByText(`${bunName} (верх)`)).toBeVisible();
    await expect(constructor.getByText(`${bunName} (низ)`)).toBeVisible();

    await expect(constructor.getByText(ingredientName, { exact: true })).toHaveCount(1);

    await expect(constructor.getByText(ingredientName, { exact: true })).toBeVisible();

    await constructor.getByRole('button', { name: 'Оформить заказ' }).click();

    const modal = page.locator('#modals');

    await expect(modal.getByText('12345', { exact: true })).toBeVisible();

    await expect(modal.getByText('идентификатор заказа')).toBeVisible();

    await expect(constructor.getByText('Выберите булки')).toHaveCount(2);

    await expect(constructor.getByText('Выберите начинку')).toBeVisible();

    await expect(constructor.getByText(`${bunName} (верх)`)).toHaveCount(0);

    await expect(constructor.getByText(`${bunName} (низ)`)).toHaveCount(0);

    await expect(constructor.getByText(ingredientName, { exact: true })).toHaveCount(0);

    await modal.getByRole('button', { name: 'Закрыть' }).click();

    await expect(modal.getByText('идентификатор заказа')).toHaveCount(0);

    await expect(modal.getByText('12345', { exact: true })).toHaveCount(0);

    await expect(page).toHaveURL('/');
  });
});
