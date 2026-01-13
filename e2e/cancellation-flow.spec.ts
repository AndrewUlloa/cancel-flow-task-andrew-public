import { test, expect, type Page } from '@playwright/test';

const createMockSubscription = () => ({
  id: 'sub_123',
  user_id: 'user_123',
  monthly_price: 2500,
  original_monthly_price: 2500,
  status: 'active',
  current_period_end: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
});

const mockSupabaseApi = async (
  page: Page,
  options?: {
    onSubscriptionFetch?: () => void;
  }
) => {
  const subscription = createMockSubscription();

  await page.route('**/rest/v1/subscriptions**', async (route) => {
    const method = route.request().method();
    if (method === 'GET') {
      options?.onSubscriptionFetch?.();
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([subscription]),
      });
    }
    if (method === 'PATCH' || method === 'POST') {
      const body = route.request().postDataJSON?.() ?? {};
      Object.assign(subscription, body);
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([subscription]),
      });
    }
    return route.continue();
  });

  await page.route('**/rest/v1/cancellations**', async (route) => {
    const method = route.request().method();
    if (method === 'GET') {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([]),
      });
    }
    if (method === 'POST') {
      const body = route.request().postDataJSON?.() ?? {};
      const cancellation = {
        id: 'cancel_123',
        ...body,
        created_at: new Date().toISOString(),
      };
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(cancellation),
      });
    }
    return route.continue();
  });
};

test.describe('Cancellation Flow - Variant B', () => {
  test.beforeEach(async ({ page }) => {
    await mockSupabaseApi(page);
    await page.goto('/');
    // Wait for page to load
    await page.getByLabel(/Switch User/i).waitFor();

    // Ensure we use a Variant B user for downsell flows
    const userSelect = page.getByLabel(/Switch User/i);
    const variantBOption = userSelect.locator('option', { hasText: /Variant B/ });
    if (await variantBOption.count()) {
      const labelText = await variantBOption.first().innerText();
      await userSelect.selectOption({ label: labelText });
      // Wait for subscription to load after user switch - wait for Manage Subscription button to be ready
      await page.getByRole('button', { name: /Manage Subscription/i }).waitFor({ state: 'visible', timeout: 15000 });
    }
  });

  test('Variant B: Job found flow - should skip downsell and go to survey', async ({ page }) => {
    // Wait for subscription to be loaded (check that loading is complete)
    await page.waitForFunction(() => {
      // Check if there's no loading spinner or if subscription data is present
      const loadingElements = document.querySelectorAll('[data-loading="true"], .loading, [aria-busy="true"]');
      return loadingElements.length === 0;
    }, { timeout: 15000 }).catch(() => {}); // Don't fail if loading indicator doesn't exist
    
    const manageButton = page.getByRole('button', { name: /Manage Subscription/i });
    await manageButton.click();
    
    // Wait for Cancel button to appear (collapsible expands with 300ms animation)
    const cancelButton = page.getByRole('button', { name: /Cancel Migrate Mate/i });
    await cancelButton.waitFor({ state: 'visible', timeout: 10000 });
    await cancelButton.click();

    // Wait for modal to open
    await page.waitForSelector('text=Hey mate');

    // Click "Yes, I've found a job"
    const yesButton = page.getByRole('button', { name: /found a job/i }).first();
    await yesButton.click();

    // Should go directly to survey (skip downsell)
    await expect(page.getByText(/How many roles/i)).toBeVisible();

    // Fill out all survey questions (4 questions when job found)
    // Question 1: Did you find your job through Migrate Mate?
    const q1Heading = page.locator('h3').filter({ hasText: /Did you find your job through Migrate Mate/i });
    const q1Section = q1Heading.locator('..').locator('div.flex');
    const q1Button = q1Section.getByRole('button', { name: /^Yes$/i }).first();
    await q1Button.waitFor({ state: 'visible' });
    await q1Button.click();
    await page.waitForTimeout(200); // Allow state to update
    
    // Question 2: How many roles did you apply for through Migrate Mate?
    const q2Heading = page.locator('h3').filter({ hasText: /How many roles/i }).filter({ hasText: /apply/i });
    const q2Section = q2Heading.locator('..').locator('div.flex');
    const q2Button = q2Section.getByRole('button', { name: /^1-5$/i }).first();
    await q2Button.waitFor({ state: 'visible' });
    await q2Button.click();
    await page.waitForTimeout(200);
    
    // Question 3: How many companies did you email directly?
    // Note: The text has "email" wrapped in <span>, so we find the heading and then the button container
    const q3Heading = page.locator('h3').filter({ hasText: /How many companies/i }).filter({ hasText: /email/i });
    const q3Section = q3Heading.locator('..').locator('div.flex'); // Find the flex div containing buttons
    const q3Button = q3Section.getByRole('button', { name: /^6-20$/i }).first();
    await q3Button.waitFor({ state: 'visible' });
    await q3Button.click();
    await page.waitForTimeout(200);
    
    // Question 4: How many different companies did you interview with?
    const q4Heading = page.locator('h3').filter({ hasText: /How many different companies/i }).filter({ hasText: /interview/i });
    const q4Section = q4Heading.locator('..').locator('div.flex');
    const q4Button = q4Section.getByRole('button', { name: /^3-5$/i }).first();
    await q4Button.waitFor({ state: 'visible' });
    await q4Button.click();
    await page.waitForTimeout(200);

    // Wait for Continue button to become enabled (survey completion triggers state update)
    const continueButton = page.getByRole('button', { name: /Continue/i });
    await expect(continueButton).toBeEnabled({ timeout: 10000 });
    await continueButton.click();

    // Should navigate to reason step
    await expect(page.getByText(/What's the main reason for cancelling/i)).toBeVisible();
  });

  test('Variant B: Job not found flow - should show downsell offer', async ({ page }) => {
    const manageButton = page.getByRole('button', { name: /Manage Subscription/i });
    await manageButton.click();
    
    // Wait for collapsible to expand and Cancel button to appear
    const cancelButton = page.getByRole('button', { name: /Cancel Migrate Mate/i });
    await cancelButton.waitFor({ state: 'visible', timeout: 10000 });
    await cancelButton.click();

    // Wait for modal to open
    await page.waitForSelector('text=Hey mate');

    // Click "Not yet – I'm still looking"
    const notYetButton = page.getByRole('button', { name: /Not yet/i }).first();
    await notYetButton.click();

    // Should show downsell offer CTA
    await expect(page.getByRole('button', { name: /Get 50% off/i })).toBeVisible();
  });

  test('Variant B: Complete cancellation flow with reason', async ({ page }) => {
    // Wait for subscription to be loaded
    await page.waitForFunction(() => {
      const loadingElements = document.querySelectorAll('[data-loading="true"], .loading, [aria-busy="true"]');
      return loadingElements.length === 0;
    }, { timeout: 15000 }).catch(() => {});
    
    const manageButton = page.getByRole('button', { name: /Manage Subscription/i });
    await manageButton.click();
    
    const cancelButton = page.getByRole('button', { name: /Cancel Migrate Mate/i });
    await cancelButton.waitFor({ state: 'visible', timeout: 10000 });
    await cancelButton.click();

    // Wait for modal to open
    await page.waitForSelector('text=Hey mate');

    // Click "Yes, I've found a job"
    const yesButton = page.getByRole('button', { name: /found a job/i }).first();
    await yesButton.click();

    // Fill out survey
    await expect(page.getByText(/How many roles/i)).toBeVisible();
    
    // Answer survey questions
    const q1Heading = page.locator('h3').filter({ hasText: /Did you find your job through Migrate Mate/i });
    const q1Section = q1Heading.locator('..').locator('div.flex');
    const q1Button = q1Section.getByRole('button', { name: /^No$/i }).first();
    await q1Button.waitFor({ state: 'visible' });
    await q1Button.click();
    await page.waitForTimeout(200);
    
    const q2Heading = page.locator('h3').filter({ hasText: /How many roles/i }).filter({ hasText: /apply/i });
    const q2Section = q2Heading.locator('..').locator('div.flex');
    const q2Button = q2Section.getByRole('button', { name: /^0$/i }).first();
    await q2Button.waitFor({ state: 'visible' });
    await q2Button.click();
    await page.waitForTimeout(200);
    
    const q3Heading = page.locator('h3').filter({ hasText: /How many companies/i }).filter({ hasText: /email/i });
    const q3Section = q3Heading.locator('..').locator('div.flex');
    const q3Button = q3Section.getByRole('button', { name: /^1-5$/i }).first();
    await q3Button.waitFor({ state: 'visible' });
    await q3Button.click();
    await page.waitForTimeout(200);
    
    const q4Heading = page.locator('h3').filter({ hasText: /How many different companies/i }).filter({ hasText: /interview/i });
    const q4Section = q4Heading.locator('..').locator('div.flex');
    const q4Button = q4Section.getByRole('button', { name: /^1-2$/i }).first();
    await q4Button.waitFor({ state: 'visible' });
    await q4Button.click();
    await page.waitForTimeout(200);

    // Wait for Continue button to become enabled
    const continueButton = page.getByRole('button', { name: /Continue/i });
    await expect(continueButton).toBeEnabled({ timeout: 10000 });
    await continueButton.click();

    // Select reason
    await expect(page.getByText(/What's the main reason for cancelling/i)).toBeVisible();
    await page.getByText('Too expensive').click();
    await page.waitForTimeout(300); // Wait for reason selection to propagate

    // Wait for detail input to appear and fill it
    const detailInput = page.getByLabel(/What price feels fair/i);
    await expect(detailInput).toBeVisible();
    await detailInput.fill('15.00');
    await detailInput.blur(); // Trigger validation
    await page.waitForTimeout(300); // Wait for validation

    // Complete cancellation
    const completeButton = page.getByRole('button', { name: /Complete cancellation/i });
    await expect(completeButton).toBeEnabled({ timeout: 10000 });
    await completeButton.click();

    // Should show completion step
    await expect(page.getByText(/sorry to see you go/i)).toBeVisible();
  });

  test('Variant B: Accept discount offer flow', async ({ page }) => {
    // Wait for subscription to be loaded
    await page.waitForFunction(() => {
      const loadingElements = document.querySelectorAll('[data-loading="true"], .loading, [aria-busy="true"]');
      return loadingElements.length === 0;
    }, { timeout: 15000 }).catch(() => {});
    
    const manageButton = page.getByRole('button', { name: /Manage Subscription/i });
    await manageButton.click();
    
    const cancelButton = page.getByRole('button', { name: /Cancel Migrate Mate/i });
    await cancelButton.waitFor({ state: 'visible', timeout: 10000 });
    await cancelButton.click();

    // Wait for modal to open
    await page.waitForSelector('text=Hey mate');

    // Click "Not yet – I'm still looking"
    const notYetButton = page.getByRole('button', { name: /Not yet/i }).first();
    await notYetButton.click();

    // Should show downsell offer immediately
    const acceptOfferButton = page.getByRole('button', { name: /Get 50% off/i });
    await expect(acceptOfferButton).toBeVisible();
    await expect(acceptOfferButton).toBeEnabled({ timeout: 10000 });
    await acceptOfferButton.click();

    // Should show discount confirmation message (Variant B shows job recommendations)
    await expect(page.getByText(/pulled together a few roles/i)).toBeVisible();
  });

  test('Variant B: Job not found - complete survey, reason, then accept discount', async ({ page }) => {
    // Wait for subscription to be loaded
    await page.waitForFunction(() => {
      const loadingElements = document.querySelectorAll('[data-loading="true"], .loading, [aria-busy="true"]');
      return loadingElements.length === 0;
    }, { timeout: 15000 }).catch(() => {});
    
    const manageButton = page.getByRole('button', { name: /Manage Subscription/i });
    await manageButton.click();
    
    const cancelButton = page.getByRole('button', { name: /Cancel Migrate Mate/i });
    await cancelButton.waitFor({ state: 'visible', timeout: 10000 });
    await cancelButton.click();

    // Wait for modal to open
    await page.waitForSelector('text=Hey mate');

    // Click "Not yet – I'm still looking"
    const notYetButton = page.getByRole('button', { name: /Not yet/i }).first();
    await notYetButton.click();

    // Should show downsell offer step first
    await expect(page.getByRole('button', { name: /Get 50% off/i })).toBeVisible();

    // Click "No thanks" to continue to survey (instead of accepting offer immediately)
    const noThanksButton = page.getByRole('button', { name: /No thanks/i });
    await noThanksButton.click();

    // Should now be on survey step
    await expect(page.getByText(/How many roles/i)).toBeVisible();

    // Fill out survey (3 questions when job not found - no "found job through Migrate Mate" question)
    const q2Heading = page.locator('h3').filter({ hasText: /How many roles/i }).filter({ hasText: /apply/i });
    const q2Section = q2Heading.locator('..').locator('div.flex');
    const q2Button = q2Section.getByRole('button', { name: /^0$/i }).first();
    await q2Button.waitFor({ state: 'visible' });
    await q2Button.click();
    await page.waitForTimeout(200);
    
    const q3Heading = page.locator('h3').filter({ hasText: /How many companies/i }).filter({ hasText: /email/i });
    const q3Section = q3Heading.locator('..').locator('div.flex');
    const q3Button = q3Section.getByRole('button', { name: /^1-5$/i }).first();
    await q3Button.waitFor({ state: 'visible' });
    await q3Button.click();
    await page.waitForTimeout(200);
    
    const q4Heading = page.locator('h3').filter({ hasText: /How many different companies/i }).filter({ hasText: /interview/i });
    const q4Section = q4Heading.locator('..').locator('div.flex');
    const q4Button = q4Section.getByRole('button', { name: /^1-2$/i }).first();
    await q4Button.waitFor({ state: 'visible' });
    await q4Button.click();
    await page.waitForTimeout(200);

    // Wait for Continue button to become enabled
    const continueButton = page.getByRole('button', { name: /Continue/i });
    await expect(continueButton).toBeEnabled({ timeout: 10000 });
    await continueButton.click();

    // Select reason
    await expect(page.getByText(/What's the main reason for cancelling/i)).toBeVisible();
    await page.getByText('Too expensive').click();
    await page.waitForTimeout(300); // Wait for reason selection to propagate

    // Fill price detail
    const detailInput = page.getByLabel(/What price feels fair/i);
    await expect(detailInput).toBeVisible();
    await detailInput.fill('18.50');
    await detailInput.blur();
    await page.waitForTimeout(300); // Wait for validation

    // Accept discount offer from reason step
    const acceptOfferButton = page.getByRole('button', { name: /Get 50% off/i });
    await expect(acceptOfferButton).toBeEnabled({ timeout: 10000 });
    await acceptOfferButton.click();

    // Should show discount confirmation
    await expect(page.getByText(/pulled together a few roles/i)).toBeVisible();
  });
});

test.describe('Cancellation Flow - Variant A', () => {
  test.beforeEach(async ({ page }) => {
    await mockSupabaseApi(page);
    await page.goto('/');
    await page.waitForSelector('text=Switch User');
    
    // Select a user that gets Variant A
    const userSelect = page.getByLabel(/Switch User/i);
    const variantAOption = userSelect.locator('option', { hasText: /Variant A/ });
    if (await variantAOption.count()) {
      const labelText = await variantAOption.first().innerText();
      await userSelect.selectOption({ label: labelText });
      // Wait for subscription to load after user switch
      await page.getByRole('button', { name: /Manage Subscription/i }).waitFor({ state: 'visible', timeout: 15000 });
    }
  });

  test('Variant A: Complete flow through survey, feedback, and visa', async ({ page }) => {
    // Wait for subscription to be loaded
    await page.waitForFunction(() => {
      const loadingElements = document.querySelectorAll('[data-loading="true"], .loading, [aria-busy="true"]');
      return loadingElements.length === 0;
    }, { timeout: 15000 }).catch(() => {});
    
    const manageButton = page.getByRole('button', { name: /Manage Subscription/i });
    await manageButton.click();
    
    const cancelButton = page.getByRole('button', { name: /Cancel Migrate Mate/i });
    await cancelButton.waitFor({ state: 'visible', timeout: 10000 });
    await cancelButton.click();

    // Wait for modal to open
    await page.waitForSelector('text=Hey mate');

    // Click "Yes, I've found a job" (Variant A always goes to survey)
    const yesButton = page.getByRole('button', { name: /found a job/i }).first();
    await yesButton.click();

    // Fill out survey (4 questions when job found)
    await expect(page.getByText(/How many roles/i)).toBeVisible();
    
    // Answer all survey questions
    const q1Heading = page.locator('h3').filter({ hasText: /Did you find your job through Migrate Mate/i });
    const q1Section = q1Heading.locator('..').locator('div.flex');
    const q1Button = q1Section.getByRole('button', { name: /^Yes$/i }).first();
    await q1Button.waitFor({ state: 'visible' });
    await q1Button.click();
    await page.waitForTimeout(200);
    
    const q2Heading = page.locator('h3').filter({ hasText: /How many roles/i }).filter({ hasText: /apply/i });
    const q2Section = q2Heading.locator('..').locator('div.flex');
    const q2Button = q2Section.getByRole('button', { name: /^6-20$/i }).first();
    await q2Button.waitFor({ state: 'visible' });
    await q2Button.click();
    await page.waitForTimeout(200);
    
    const q3Heading = page.locator('h3').filter({ hasText: /How many companies/i }).filter({ hasText: /email/i });
    const q3Section = q3Heading.locator('..').locator('div.flex');
    const q3Button = q3Section.getByRole('button', { name: /^20\+$/i }).first();
    await q3Button.waitFor({ state: 'visible' });
    await q3Button.click();
    await page.waitForTimeout(200);
    
    const q4Heading = page.locator('h3').filter({ hasText: /How many different companies/i }).filter({ hasText: /interview/i });
    const q4Section = q4Heading.locator('..').locator('div.flex');
    const q4Button = q4Section.getByRole('button', { name: /^5\+$/i }).first();
    await q4Button.waitFor({ state: 'visible' });
    await q4Button.click();
    await page.waitForTimeout(200);

    // Wait for Continue button to become enabled
    const continueButton = page.getByRole('button', { name: /Continue/i });
    await expect(continueButton).toBeEnabled({ timeout: 10000 });
    await continueButton.click();

    // Variant A goes directly to feedback step (NOT reason step)
    await expect(page.getByLabel(/Share your thoughts/i)).toBeVisible();

    // Fill feedback (minimum 25 characters)
    const feedbackInput = page.getByLabel(/Share your thoughts/i);
    await feedbackInput.fill('I think the platform could benefit from more personalized job recommendations and better email templates.');
    await expect(feedbackInput).toHaveValue(/personalized job recommendations/i);

    // Continue to visa help step
    await continueButton.click();
    await expect(page.getByText(/Is your company providing an immigration lawyer/i)).toBeVisible();

    // Answer lawyer question - find label containing "No" near the lawyer question
    const lawyerQuestion = page.getByText(/Is your company providing an immigration lawyer/i);
    const noLabel = lawyerQuestion.locator('..').locator('label').filter({ hasText: /^No$/i }).first();
    await noLabel.click();
    await page.waitForTimeout(300); // Wait for state update
    
    // Wait for visa type input to appear
    const visaInput = page.getByLabel(/Enter Visa Type/i);
    await expect(visaInput).toBeVisible();
    await visaInput.fill('H-1B');
    await expect(visaInput).toHaveValue('H-1B');
    await page.waitForTimeout(300); // Wait for validation

    // Complete cancellation - wait for button to be enabled
    const completeButton = page.getByRole('button', { name: /Complete cancellation/i });
    await expect(completeButton).toBeEnabled({ timeout: 10000 });
    await completeButton.click();
    
    // Should show completion step
    await expect(page.getByText(/cancellation.*sorted/i)).toBeVisible();
  });
});

test.describe('Subscription refresh behavior', () => {
  const selectVariantB = async (page: Page) => {
    const userSelect = page.getByLabel(/Switch User/i);
    const variantBOption = userSelect.locator('option', { hasText: /Variant B/ });
    if (await variantBOption.count()) {
      const labelText = await variantBOption.first().innerText();
      await userSelect.selectOption({ label: labelText });
      await page.waitForTimeout(300);
    }
  };

  test('closing the cancellation modal without actions does not refetch subscription', async ({ page }) => {
    let subscriptionFetches = 0;
    await mockSupabaseApi(page, { onSubscriptionFetch: () => { subscriptionFetches += 1; } });

    await page.goto('/');
    await selectVariantB(page);

    const manageButton = page.getByRole('button', { name: /Manage Subscription/i });
    await manageButton.waitFor({ state: 'visible', timeout: 15000 });
    const fetchesAfterLoad = subscriptionFetches;

    await manageButton.click();
    const cancelButton = page.getByRole('button', { name: /Cancel Migrate Mate/i });
    await cancelButton.waitFor({ state: 'visible', timeout: 10000 });
    await cancelButton.click();

    await page.waitForSelector('text=Hey mate');
    await page.getByLabel('Close modal').click();

    await page.waitForTimeout(500); // allow any stray requests to fire
    expect(subscriptionFetches).toBe(fetchesAfterLoad);
  });

  test('accepting the offer triggers a subscription refresh on close', async ({ page }) => {
    let subscriptionFetches = 0;
    await mockSupabaseApi(page, { onSubscriptionFetch: () => { subscriptionFetches += 1; } });

    await page.goto('/');
    await selectVariantB(page);

    const manageButton = page.getByRole('button', { name: /Manage Subscription/i });
    await manageButton.waitFor({ state: 'visible', timeout: 15000 });
    const fetchesAfterLoad = subscriptionFetches;

    await manageButton.click();
    const cancelButton = page.getByRole('button', { name: /Cancel Migrate Mate/i });
    await cancelButton.waitFor({ state: 'visible', timeout: 10000 });
    await cancelButton.click();

    await page.waitForSelector('text=Hey mate');

    const notYetButton = page.getByRole('button', { name: /Not yet/i }).first();
    await notYetButton.click();

    const acceptOfferButton = page.getByRole('button', { name: /Get 50% off/i });
    await expect(acceptOfferButton).toBeVisible();
    await acceptOfferButton.click();

    await expect(page.getByRole('heading', { name: /Subscription Continued/i }).first()).toBeVisible();

    await page.getByLabel('Close modal').click();
    await page.waitForTimeout(500);

    expect(subscriptionFetches).toBe(fetchesAfterLoad + 1);
  });
});
