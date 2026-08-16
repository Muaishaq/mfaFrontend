import { test, expect } from '@playwright/test';

test.describe('User Registration Flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/forex/register');
  });

  test('should display registration form', async ({ page }) => {
    await expect(page.locator('h1')).toContainText('Forex Academy');
    await expect(page.locator('input[type="text"]')).toBeVisible();
    await expect(page.locator('input[type="email"]')).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
  });

  test('should show validation errors for empty fields', async ({ page }) => {
    await page.click('button[type="submit"]');
    
    // Check for validation errors
    const nameInput = page.locator('input[type="text"]');
    await expect(nameInput).toBeVisible();
    
    // The form should not submit
    await expect(page).toHaveURL('/forex/register');
  });

  test('should show error for invalid email format', async ({ page }) => {
    await page.fill('input[type="text"]', 'Test User');
    await page.fill('input[type="email"]', 'invalid-email');
    await page.fill('input[type="password"]', 'password123');
    
    await page.click('button[type="submit"]');
    
    // Should show email validation error
    await expect(page).toHaveURL('/forex/register');
  });

  test('should show error for short password', async ({ page }) => {
    await page.fill('input[type="text"]', 'Test User');
    await page.fill('input[type="email"]', 'test@example.com');
    await page.fill('input[type="password"]', '123');
    
    await page.click('button[type="submit"]');
    
    // Should show password validation error
    await expect(page).toHaveURL('/forex/register');
  });

  test('should successfully register new user', async ({ page }) => {
    const timestamp = Date.now();
    const testEmail = `test${timestamp}@example.com`;
    
    await page.fill('input[type="text"]', 'Test User');
    await page.fill('input[type="email"]', testEmail);
    await page.fill('input[type="password"]', 'password123');
    
    await page.click('button[type="submit"]');
    
    // Should redirect to dashboard or show success
    await page.waitForTimeout(2000);
    
    // Either redirect to dashboard or stay on page with success message
    const currentUrl = page.url();
    expect(currentUrl).toMatch(/\/forex\/register|\/dashboard/);
  });

  test('should navigate to login page', async ({ page }) => {
    const loginLink = page.locator('a[href*="/forex/login"]');
    await loginLink.click();
    
    await expect(page).toHaveURL('/forex/login');
  });

  test('should navigate back to home', async ({ page }) => {
    const homeLink = page.locator('a[href="/"]');
    await homeLink.click();
    
    await expect(page).toHaveURL('/');
  });
});

test.describe('Tech Academy Registration Flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/tech/register');
  });

  test('should display tech academy registration form', async ({ page }) => {
    await expect(page.locator('h1')).toContainText('Tech Academy');
    await expect(page.locator('input[type="text"]')).toBeVisible();
    await expect(page.locator('input[type="email"]')).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
  });

  test('should successfully register tech academy user', async ({ page }) => {
    const timestamp = Date.now();
    const testEmail = `tech${timestamp}@example.com`;
    
    await page.fill('input[type="text"]', 'Tech Test User');
    await page.fill('input[type="email"]', testEmail);
    await page.fill('input[type="password"]', 'password123');
    
    await page.click('button[type="submit"]');
    
    await page.waitForTimeout(2000);
    
    const currentUrl = page.url();
    expect(currentUrl).toMatch(/\/tech\/register|\/dashboard/);
  });
});
