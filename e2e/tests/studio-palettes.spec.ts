import { expect, test } from '@playwright/test'

test('choosing a Studio color keeps the settings dialog in place', async ({ page }) => {
	await page.goto('/crm/contacts/view/list')
	await page.locator('[data-slot="sidebar"] .mt-auto > button[aria-label]').last().click()
	await page.getByText('My settings', { exact: true }).click()
	await page.locator('[data-page="Preferences"]').click()

	const heading = page.getByRole('heading', { name: 'Preferences' })
	const studio = page.getByRole('group', { name: 'Studio', exact: true })
	await expect(studio.getByRole('radio')).toHaveCount(8)

	const orange = studio.getByRole('radio', { name: 'Orange' })
	const card = studio.locator('label').filter({ has: page.getByText('Orange', { exact: true }) })
	await card.scrollIntoViewIfNeeded()
	const top = () => heading.evaluate(el => el.getBoundingClientRect().top)
	const initialTop = await top()

	// Clicking the visible label used to focus an offscreen radio and scroll the dialog.
	await card.click()
	await expect(orange).toBeChecked()
	await expect(orange).toBeInViewport({ ratio: 1 })
	expect(await top()).toBe(initialTop)

	await page.keyboard.press('ArrowRight')
	const yellow = studio.getByRole('radio', { name: 'Yellow' })
	await expect(yellow).toBeFocused()
	await expect(yellow).toBeChecked()
	await expect(orange).not.toBeChecked()
	expect(await top()).toBe(initialTop)
})

test('Studio saves the wallpaper independently of color and other palettes', async ({ page }) => {
	const user = process.env.FRAPPE_USER || 'Administrator'
	await page.goto('/crm/contacts/view/list')
	await page.evaluate(user => {
		localStorage.setItem('theme', 'dark')
		localStorage.setItem(`crm:palette:${user}`, 'studio')
		localStorage.setItem(`crm:backdrop:${user}:studio`, 'folds')
	}, user)
	await page.reload()

	const root = page.locator('html')
	const studio = page.getByRole('group', { name: 'Studio', exact: true })
	const backgrounds = page.locator('.crm-studio-backgrounds')
	const openPreferences = async () => {
		await page.locator('[data-slot="sidebar"] .mt-auto > button[aria-label]').last().click()
		await page.getByText('My settings', { exact: true }).click()
		await page.locator('[data-page="Preferences"]').click()
	}
	await openPreferences()
	await expect(root).toHaveAttribute('data-theme', 'dark')
	await expect(backgrounds.getByRole('radio', { name: 'Folded paper' })).toBeChecked()

	// Switching categories previews options without applying the first item.
	const images = new Set<string>()
	for (const group of ['Paper', 'Textures', 'Patterns', 'Cities']) {
		await backgrounds.getByText(group, { exact: true }).click()
		const urls = await backgrounds.locator('.crm-palette-art').evaluateAll(cards =>
			Promise.all(cards.map(async card => {
				const image = getComputedStyle(card).backgroundImage
				if (image === 'none') return image
				const source = new Image()
				source.src = image.slice(5, -2)
				await source.decode()
				return source.src
			})),
		)
		for (const url of urls) images.add(url)
	}
	expect(images.has('none')).toBe(true)
	expect(images.size).toBe(22)
	await expect(root).toHaveAttribute('data-crm-backdrop-choice', 'folds')

	const helsinki = backgrounds.getByRole('radio', { name: 'Helsinki' })
	await helsinki.check()
	await studio.getByRole('radio', { name: 'Orange' }).check()
	await expect(helsinki).toBeChecked()
	await expect(root).toHaveAttribute('data-crm-backdrop-choice', 'helsinki')

	await page.getByRole('radio', { name: 'Shu', exact: true }).check()
	await expect(backgrounds).toHaveCount(0)
	await expect(root).not.toHaveAttribute('data-crm-studio-frame')
	await studio.getByRole('radio', { name: 'Green' }).check()
	await expect(helsinki).toBeChecked()
	await page.reload()
	await openPreferences()
	await expect(studio.getByRole('radio', { name: 'Green' })).toBeChecked()
	await expect(helsinki).toBeChecked()
	await expect(root).toHaveAttribute('data-crm-studio-frame', 'city')
})
