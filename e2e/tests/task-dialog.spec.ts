import { expect, test } from '@playwright/test'

test('dragging the empty part of the task title bar preserves the draft and focus', async ({ page }) => {
	await page.goto('/crm/tasks/view/list')
	await page.locator('#app-header button').filter({ has: page.locator('.lucide-plus') }).click()

	const dialog = page.getByRole('dialog')
	const heading = dialog.getByRole('heading').first()
	const title = dialog.locator('input[type="text"]').first()
	await title.fill('Draft task')
	const start = await heading.evaluate(el => {
		const text = el.getBoundingClientRect()
		const panel = el.closest('[role="dialog"]')!.getBoundingClientRect()
		return { x: (text.right + panel.right) / 2, y: text.top + text.height / 2, left: panel.left }
	})
	await page.mouse.move(start.x, start.y)
	await page.mouse.down()
	await page.mouse.move(start.x + 80, start.y + 24, { steps: 8 })
	await page.mouse.up()

	await expect.poll(() => dialog.evaluate(el => el.getBoundingClientRect().left)).toBeGreaterThan(start.left + 60)
	await expect(title).toBeFocused()
	await expect(title).toHaveValue('Draft task')
	await page.keyboard.press('Escape')
	await expect(dialog).toBeHidden()
})
