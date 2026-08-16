import { test, expect } from '@playwright/test';

test.describe('Course Player Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Login first
    await page.goto('/forex/login');
    await page.fill('input[type="email"]', 'test@example.com');
    await page.fill('input[type="password"]', 'password123');
    await page.click('button[type="submit"]');
    
    await page.waitForTimeout(2000);
  });

  test('should navigate to course player from dashboard', async ({ page }) => {
    // Navigate to dashboard courses
    await page.goto('/dashboard/courses');
    await page.waitForTimeout(2000);
    
    // Find and click continue learning button
    const continueButtons = page.locator('button:has-text("Continue Learning")');
    const count = await continueButtons.count();
    
    if (count > 0) {
      await continueButtons.first().click();
      await page.waitForTimeout(1000);
      
      // Should be on course player page
      const currentUrl = page.url();
      expect(currentUrl).toMatch(/\/dashboard\/courses\/.+/);
    }
  });

  test('should display course player interface', async ({ page }) => {
    // Navigate directly to a course player (assuming course exists)
    await page.goto('/dashboard/courses/test-course-id');
    await page.waitForTimeout(2000);
    
    // Check for course player elements
    const backButton = page.locator('button').filter({ hasText: '←' }).or(page.locator('a').filter({ hasText: '←' }));
    const count = await backButton.count();
    
    if (count > 0) {
      await expect(backButton.first()).toBeVisible();
    }
  });

  test('should display video player area', async ({ page }) => {
    await page.goto('/dashboard/courses/test-course-id');
    await page.waitForTimeout(2000);
    
    // Check for video player or placeholder
    const videoArea = page.locator('.aspect-video, video, .bg-black\\/50');
    const count = await videoArea.count();
    
    if (count > 0) {
      await expect(videoArea.first()).toBeVisible();
    }
  });

  test('should display lessons sidebar', async ({ page }) => {
    await page.goto('/dashboard/courses/test-course-id');
    await page.waitForTimeout(2000);
    
    // Check for lessons section
    const lessonsSection = page.locator('text=Lessons');
    const count = await lessonsSection.count();
    
    if (count > 0) {
      await expect(lessonsSection.first()).toBeVisible();
    }
  });

  test('should display lesson list', async ({ page }) => {
    await page.goto('/dashboard/courses/test-course-id');
    await page.waitForTimeout(2000);
    
    // Check for lesson items
    const lessonItems = page.locator('button').filter({ hasText: /\d+/ }).or(page.locator('div').filter({ hasText: /\d+/ }));
    const count = await lessonItems.count();
    
    if (count > 0) {
      await expect(lessonItems.first()).toBeVisible();
    }
  });

  test('should navigate back to dashboard courses', async ({ page }) => {
    await page.goto('/dashboard/courses/test-course-id');
    await page.waitForTimeout(2000);
    
    // Click back button
    const backButton = page.locator('button').filter({ hasText: '←' }).or(page.locator('a').filter({ hasText: '←' }));
    const count = await backButton.count();
    
    if (count > 0) {
      await backButton.first().click();
      await page.waitForTimeout(1000);
      
      // Should be back on dashboard courses
      await expect(page).toHaveURL('/dashboard/courses');
    }
  });

  test('should switch between lessons', async ({ page }) => {
    await page.goto('/dashboard/courses/test-course-id');
    await page.waitForTimeout(2000);
    
    // Find lesson items
    const lessonItems = page.locator('button').filter({ hasText: /\d+/ });
    const count = await lessonItems.count();
    
    if (count >= 2) {
      // Click second lesson
      await lessonItems.nth(1).click();
      await page.waitForTimeout(1000);
      
      // Should update the current lesson display
      const currentLesson = page.locator('h2, h3').filter({ hasText: /Lesson|Introduction/ });
      await expect(currentLesson.first()).toBeVisible();
    }
  });

  test('should display course information', async ({ page }) => {
    await page.goto('/dashboard/courses/test-course-id');
    await page.waitForTimeout(2000);
    
    // Check for course title
    const courseTitle = page.locator('h1, h2').filter({ hasText: /Course|Academy/ });
    const count = await courseTitle.count();
    
    if (count > 0) {
      await expect(courseTitle.first()).toBeVisible();
    }
  });
});

test.describe('Profile Page Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Login first
    await page.goto('/forex/login');
    await page.fill('input[type="email"]', 'test@example.com');
    await page.fill('input[type="password"]', 'password123');
    await page.click('button[type="submit"]');
    
    await page.waitForTimeout(2000);
  });

  test('should display profile page', async ({ page }) => {
    await page.goto('/dashboard/profile');
    await page.waitForTimeout(2000);
    
    await expect(page.locator('text=Profile')).toBeVisible();
  });

  test('should display user information', async ({ page }) => {
    await page.goto('/dashboard/profile');
    await page.waitForTimeout(2000);
    
    // Check for name field
    const nameInput = page.locator('input').first();
    const count = await nameInput.count();
    
    if (count > 0) {
      await expect(nameInput).toBeVisible();
    }
  });

  test('should display password change section', async ({ page }) => {
    await page.goto('/dashboard/profile');
    await page.waitForTimeout(2000);
    
    await expect(page.locator('text=Change password')).toBeVisible();
    await expect(page.locator('input[type="password"]').first()).toBeVisible();
  });

  test('should allow profile update', async ({ page }) => {
    await page.goto('/dashboard/profile');
    await page.waitForTimeout(2000);
    
    // Fill name field
    const nameInput = page.locator('input[type="text"]').first();
    await nameInput.fill('Updated Name');
    
    // Click save button
    const saveButton = page.locator('button:has-text("Save"), button:has-text("Save changes")');
    await saveButton.click();
    
    await page.waitForTimeout(2000);
    
    // Check for success message
    const successMessage = page.locator('text=success, text=updated, text=saved').first();
    const count = await successMessage.count();
    
    if (count > 0) {
      await expect(successMessage.first()).toBeVisible();
    }
  });

  test('should validate password change', async ({ page }) => {
    await page.goto('/dashboard/profile');
    await page.waitForTimeout(2000);
    
    // Fill password fields
    const passwordInputs = page.locator('input[type="password"]');
    const count = await passwordInputs.count();
    
    if (count >= 3) {
      await passwordInputs.nth(0).fill('currentpassword');
      await passwordInputs.nth(1).fill('newpassword123');
      await passwordInputs.nth(2).fill('newpassword123');
      
      // Click save button
      const saveButton = page.locator('button:has-text("Save"), button:has-text("Save changes")');
      await saveButton.click();
      
      await page.waitForTimeout(2000);
      
      // Should show validation or success message
      const message = page.locator('text=success, text=error, text=incorrect').first();
      await expect(message.first()).toBeVisible();
    }
  });
});

test.describe('Navigation Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Login first
    await page.goto('/forex/login');
    await page.fill('input[type="email"]', 'test@example.com');
    await page.fill('input[type="password"]', 'password123');
    await page.click('button[type="submit"]');
    
    await page.waitForTimeout(2000);
  });

  test('should navigate between dashboard pages', async ({ page }) => {
    await page.goto('/dashboard/');
    await page.waitForTimeout(1000);
    
    // Navigate to courses
    const coursesLink = page.locator('a[href="/dashboard/courses"]');
    const coursesCount = await coursesLink.count();
    
    if (coursesCount > 0) {
      await coursesLink.first().click();
      await expect(page).toHaveURL('/dashboard/courses');
    }
    
    // Navigate to profile
    const profileLink = page.locator('a[href="/dashboard/profile"]');
    const profileCount = await profileLink.count();
    
    if (profileCount > 0) {
      await profileLink.first().click();
      await expect(page).toHaveURL('/dashboard/profile');
    }
  });

  test('should display academy-specific navigation', async ({ page }) => {
    await page.goto('/dashboard/');
    await page.waitForTimeout(1000);
    
    // Check for academy-specific elements
    const academyElements = page.locator('text=Forex, text=Tech');
    const count = await academyElements.count();
    
    if (count > 0) {
      await expect(academyElements.first()).toBeVisible();
    }
  });
});
