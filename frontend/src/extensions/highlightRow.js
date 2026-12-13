// Briefly rings a row that the address points at, such as the note of `#notes/<note>`, so
// the eye finds it after the scroll. The ring follows the row's own corners and leaves no
// class or style behind.
export function highlightRow(el) {
  if (!el?.animate) return
  const corners = el.firstElementChild ? getComputedStyle(el.firstElementChild).borderRadius : ''
  const ring = { boxShadow: '0 0 0 2px var(--outline-gray-5)', borderRadius: corners }
  el.animate(
    [ring, { ...ring, offset: 0.7 }, { boxShadow: '0 0 0 2px transparent', borderRadius: corners }],
    { duration: 2500, easing: 'ease-out' },
  )
}
