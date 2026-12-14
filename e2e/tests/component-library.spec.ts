import { expect, test } from '@playwright/test'

const salesUser = process.env.CRM_SALES_USER
const salesPassword = process.env.CRM_SALES_PASSWORD

test('admin opens the component library from the user menu', async ({ page }) => {
	await page.goto('/crm/leads/view/list')
	const sidebar = page.locator('[data-slot="sidebar"]')
	await expect(sidebar).not.toContainText('Component library')
	await sidebar.locator('.mt-auto > button[aria-label]').last().click()
	const settings = page.getByText('My settings', { exact: true })
	await expect(settings).toBeVisible()
	const library = page.getByText('Component library', { exact: true })
	await expect(library).toBeVisible()
	await library.click()
	await expect(page).toHaveURL(/\/crm\/components/)
	await expect(page.locator('.crm-gallery h1')).toHaveText('Komponenttikirjasto')
	await page.reload()
	await expect(page.locator('#sub-doctype')).toBeVisible()
	await page.getByText('Kaikki esimerkit', { exact: true }).click()
	await expect(page.locator('.gallery-index-items button')).toHaveCount(83)
	await expect(page.locator('.gallery-demo button').first()).toBeVisible()
})

test.describe('restricted account', () => {
	test.use({ storageState: { cookies: [], origins: [] } })

	test('a Sales User cannot open the component library', async ({ page }) => {
		test.skip(!salesUser || !salesPassword, 'Set CRM_SALES_USER and CRM_SALES_PASSWORD')
		const response = await page.request.post('/api/method/login', {
			form: { usr: salesUser!, pwd: salesPassword! },
		})
		expect(response.ok()).toBeTruthy()
		await page.goto('/crm/leads/view/list')
		await page.locator('[data-slot="sidebar"] .mt-auto > button[aria-label]').last().click()
		await expect(page.getByText('My settings', { exact: true })).toBeVisible()
		await expect(page.getByText('Component library', { exact: true })).toHaveCount(0)
		await page.goto('/crm/components')
		await expect(page).not.toHaveURL(/\/crm\/components/)
		await expect(page.locator('.crm-gallery')).toHaveCount(0)
	})
})
