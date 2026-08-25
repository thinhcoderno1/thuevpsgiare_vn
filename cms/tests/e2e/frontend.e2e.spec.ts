import { test, expect } from '@playwright/test'

test.describe('CMS entrypoint', () => {
  test('redirects the homepage to the admin panel', async ({ page }) => {
    await page.goto('http://localhost:3001')
    await expect(page).toHaveURL(/\/admin/)
  })
})
