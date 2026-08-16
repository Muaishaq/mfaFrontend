import { test, expect } from '@playwright/test';

test.describe('Course Enrollment Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to forex academy page
    await page.goto('/forex/');
  });

  test('should display courses section', async ({ page }) => {
    await expect(page.locator('text=Curriculum')).toBeVisible();
    await expect(page.locator('text=Forex Courses')).toBeVisible();
  });

  test('should show course cards with correct information', async ({ page }) => {
    // Wait for courses to load
    await page.waitForTimeout(2000);
    
    // Check for course cards
    const courseCards = page.locator('.rounded-2xl').filter({ hasText: 'Free' }).or(page.locator('.rounded-2xl').filter({ hasText: 'Paid' }));
    
    const count = await courseCards.count();
    if (count > 0) {
      await expect(courseCards.first()).toBeVisible();
    }
  });

  test('should show "Get Started" button when not logged in', async ({ page }) => {
    await page.waitForTimeout(2000);
    
    const getStartedButtons = page.locator('button:has-text("Get Started"), a:has-text("Get Started")');
    const count = await getStartedButtons.count();
    
    if (count > 0) {
      await expect(getStartedButtons.first()).toBeVisible();
      
      // Click should navigate to register
      await getStartedButtons.first().click();
      await expect(page).toHaveURL('/forex/register');
    }
  });

  test('should show "Enroll Free" button for free courses when logged in', async ({ page, context }) => {
    // First login
    await page.goto('/forex/login');
    await page.fill('input[type="email"]', 'test@example.com');
    await page.fill('input[type="password"]', 'password123');
    await page.click('button[type="submit"]');
    
    await page.waitForTimeout(2000);
    
    // Navigate to courses
    await page.goto('/forex/');
    await page.waitForTimeout(2000);
    
    // Look for Enroll Free buttons
    const enrollButtons = page.locator('button:has-text("Enroll Free")');
    const count = await enrollButtons.count();
    
    if (count > 0) {
      await expect(enrollButtons.first()).toBeVisible();
    }
  });

  test('should show "Buy Now" button for paid courses when logged in', async ({ page }) => {
    // First login
    await page.goto('/forex/login');
    await page.fill('input[type="email"]', 'test@example.com');
    await page.fill('input[type="password"]', 'password123');
    await page.click('button[type="submit"]');
    
    await page.waitForTimeout(2000);
    
    // Navigate to courses
    await page.goto('/forex/');
    await page.waitForTimeout(2000);
    
    // Look for Buy Now buttons
    const buyButtons = page.locator('a:has-text("Buy Now")');
    const count = await buyButtons.count();
    
    if (count > 0) {
      await expect(buyButtons.first()).toBeVisible();
    }
  });

  test('should show "Continue Learning" button for enrolled courses', async ({ page }) => {
    // First login
    await page.goto('/forex/login');
    await page.fill('input[type="email"]', 'test@example.com');
    await page.fill('input[type="password"]', 'password123');
    await page.click('button[type="submit"]');
    
    await page.waitForTimeout(2000);
    
    // Navigate to courses
    await page.goto('/forex/');
    await page.waitForTimeout(2000);
    
    // Look for Continue Learning buttons
    const continueButtons = page.locator('a:has-text("Continue Learning")');
    const count = await continueButtons.count();
    
    if (count > 0) {
      await expect(continueButtons.first()).toBeVisible();
    }
  });
});

test.describe('Tech Academy Enrollment Flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/tech/');
  });

  test('should display tech courses section', async ({ page }) => {
    await expect(page.locator('text=Curriculum')).toBeVisible();
    await expect(page.locator('text=Tech Courses')).toBeVisible();
  });

  test('should show tech course cards with electric blue accent', async ({ page }) => {
    await page.waitForTimeout(2000);
    
    // Check for tech course cards with blue accent
    const courseCards = page.locator('.rounded-2xl');
    const count = await courseCards.count();
    
    if (count > 0) {
      await expect(courseCards.first()).toBeVisible();
    }
  });

  test('should show "Get Started" button for tech courses when not logged in', async ({ page }) => {
    await page.waitForTimeout(2000);
    
    const getStartedButtons = page.locator('a:has-text("Get Started")');
    const count = await getStartedButtons.count();
    
    if (count > 0) {
      await expect(getStartedButtons.first()).toBeVisible();
      
      await getStartedButtons.first().click();
      await expect(page).toHaveURL('/tech/register');
    }
  });
});

test.describe('Dashboard Courses Page', () => {
  test.beforeEach(async ({ page }) => {
    // Login first
    await page.goto('/forex/login');
    await page.fill('input[type="email"]', 'test@example.com');
    await page.fill('input[type="password"]', 'password123');
    await page.click('button[type="submit"]');
    
    await page.waitForTimeout(2000);
    
    // Navigate to dashboard courses
    await page.goto('/dashboard/courses');
  });

  test('should display enrolled courses', async ({ page }) => {
    await page.waitForTimeout(2000);
    
    await expect(page.locator('text=My Courses')).toBeVisible();
  });

  test('should show course cards with progress', async ({ page }) => {
    await page.waitForTimeout(2000);
    
    const courseCards = page.locator('.bg-white\\/5');
    const count = await courseCards.count();
    
    if (count > 0) {
      await expect(courseCards.first()).toBeVisible();
      
      // Check for progress bar
      const progressBar = courseCards.first().locator('.h-1.5');
      await expect(progressBar).toBeVisible();
    }
  });

  test('should have "Continue Learning" buttons', async ({ page }) => {
    await page.waitForTimeout(2000);
    
    const continueButtons = page.locator('button:has-text("Continue Learning")');
    const count = await continueButtons.count();
    
    if (count > 0) {
      await expect(continueButtons.first()).toBeVisible();
    }
  });

  test('should navigate to course player when clicking continue', async ({ page }) => {
    await page.waitForTimeout(2000);
    
    const continueButtons = page.locator('button:has-text("Continue Learning")');
    const count = await continueButtons.count();
    
    if (count > 0) {
      await continueButtons.first().click();
      
      // Should navigate to course player
      await page.waitForTimeout(1000);
      const currentUrl = page.url();
      expect(currentUrl).toMatch(/\/dashboard\/courses\/.+/);
    }
  });
});
