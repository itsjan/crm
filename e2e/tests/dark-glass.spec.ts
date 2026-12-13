import { expect, test } from '@playwright/test'

test('dark glass uses only the rounded outer edge of the CRM sidebar', async ({ page }) => {
	await page.addInitScript(user => {
		localStorage.setItem('theme', 'dark')
		localStorage.setItem(`crm:surface:${user}`, 'glass')
		localStorage.setItem(`crm:palette:${user}`, 'aizome')
	}, process.env.FRAPPE_USER || 'Administrator')
	await page.goto('/crm/contacts/view/list')

	const root = page.locator('html')
	await expect(root).toHaveAttribute('data-theme', 'dark')
	await expect(root).toHaveAttribute('data-crm-surface', 'glass')
	await expect(root).toHaveClass(/crm-palette-aizome/)

	const sidebar = page.locator('.crm-theme-shell > * > [data-slot="sidebar"]')
	const panel = sidebar.locator('..')
	for (const width of [1460, 820]) {
		await page.setViewportSize({ width, height: 900 })
		await expect(sidebar).toBeVisible()
		await expect(panel).toHaveCSS('border-right-width', '1px')
		await expect(sidebar).toHaveCSS('border-right-width', '0px')
		const radius = await panel.evaluate(el => getComputedStyle(el).borderTopRightRadius)
		expect(parseFloat(radius)).toBeGreaterThan(0)
		await expect(sidebar).toHaveCSS('border-top-right-radius', radius)
	}
})
