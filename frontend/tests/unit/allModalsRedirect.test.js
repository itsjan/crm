import { createApp, h, ref } from 'vue'
import AllModals from '@/components/Activities/AllModals.vue'

const state = vi.hoisted(() => ({ route: { name: 'Lead', hash: '' }, push: vi.fn(), modal: null }))

vi.mock('vue-router', () => ({
  useRoute: () => state.route,
  useRouter: () => ({ push: state.push }),
}))
vi.mock('@/composables/doctypeModal', () => ({
  useDoctypeModal: () => ({ showModal: (options) => (state.modal = options) }),
}))
vi.mock('@/composables/onboarding', () => ({
  useCrmOnboarding: () => ({ completeStep: vi.fn() }),
}))
vi.mock('@framework/ui/telemetry', () => ({
  useTelemetry: () => ({ capture: vi.fn() }),
}))
vi.mock('frappe-ui', () => ({ call: vi.fn() }))

function mountModals() {
  const modals = ref(null)
  const onRedirect = vi.fn()
  const app = createApp({
    render: () =>
      h(AllModals, {
        ref: modals,
        modelValue: { reload: vi.fn() },
        doctype: 'FUND Application',
        doc: { name: 'FUND-APP-0001' },
        onRedirect,
      }),
  })
  app.mount(document.createElement('div'))
  return { modals, onRedirect, app }
}

beforeEach(() => {
  state.push.mockClear()
  state.modal = null
})

describe('AllModals after creating', () => {
  it('pushes the hash of the created kind on a Lead and a Deal, and emits nothing', () => {
    for (const name of ['Lead', 'Deal']) {
      state.route = { name, hash: '#activity' }
      state.push.mockClear()
      const { modals, onRedirect, app } = mountModals()
      modals.value.showTask()
      state.modal.callbacks.afterInsert({ doctype: 'CRM Task' })
      expect(state.push).toHaveBeenCalledWith({ name, hash: '#tasks' })
      expect(onRedirect).not.toHaveBeenCalled()
      app.unmount()
    }
  })

  it('hands the tab to the page on any other route, without navigating', () => {
    state.route = { name: 'FUND Application', hash: '#activity' }
    const { modals, onRedirect, app } = mountModals()
    modals.value.showTask()
    state.modal.callbacks.afterInsert({ doctype: 'CRM Task' })
    modals.value.showNote()
    state.modal.callbacks.afterInsert({ doctype: 'FCRM Note' })
    modals.value.createCallLog()
    state.modal.callbacks.afterInsert({ doctype: 'CRM Call Log' })
    expect(onRedirect.mock.calls).toEqual([['tasks'], ['notes'], ['calls']])
    expect(state.push).not.toHaveBeenCalled()
    app.unmount()
  })
})
