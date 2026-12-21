import {
  getRegisteredNavigationItems,
  registerRecordPages,
} from '@/extensions/pages'
import { createMemoryHistory, createRouter } from 'vue-router'

describe('read-only pages', () => {
  afterEach(() => {
    delete window.read_pages
  })
  it('only registers routes supplied at boot, with fixed methods', () => {
    const router = createRouter({ history: createMemoryHistory(), routes: [] })
    registerRecordPages(router)
    expect(router.hasRoute('Catalogue')).toBe(false)
    const page = {
      route: 'catalogue',
      label: 'Catalogue',
      list_method: 'app.list',
      detail_method: 'app.detail',
    }
    window.read_pages = [page]
    registerRecordPages(router)
    expect(
      getRegisteredNavigationItems().some((item) => item.route === 'Catalogue')
    ).toBe(true)
    const resolved = router.resolve('/catalogue/item?detail_method=other')
    expect(resolved.name).toBe('catalogue-detail')
    expect(resolved.matched[0].props.default.page).toEqual(page)
    expect(router.resolve('/catalogue/view').name).toBe('Catalogue')
  })
})
