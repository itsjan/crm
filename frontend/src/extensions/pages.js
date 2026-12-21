import FileTextIcon from '@/components/Icons/FileTextIcon.vue'

const nativePages = {
  'CRM Organization': {
    name: 'Organization',
    param: 'organizationId',
    title_field: 'organization_name',
  },
  'CRM Deal': {
    name: 'Deal',
    param: 'dealId',
    title_field: 'title',
    parents: [{ field: 'organization', doctype: 'CRM Organization' }],
  },
}

export function getRegisteredPage(doctype) {
  return (window.pages || []).find((page) => page.doctype === doctype)
}

export function getRecordRoute(doctype, docname) {
  if (getRegisteredPage(doctype)) return { name: doctype, params: { docname } }
  const page = nativePages[doctype]
  if (page) return { name: page.name, params: { [page.param]: docname } }
}

// A note of an app's record page links back to it in the CRM's note view, as a lead's or a
// deal's note does (composables/noteView.ts); the title comes from the page's title field.
export function noteLinkedDocs() {
  return Object.fromEntries(
    (window.pages || []).map((page) => [
      page.doctype,
      {
        label: __(page.label_singular || page.label),
        route: page.doctype,
        param: 'docname',
        titleField: page.title_field || 'name',
      },
    ]),
  )
}

export function getParentPage(doctype) {
  return getRegisteredPage(doctype) || nativePages[doctype]
}

export function registerRecordPages(router) {
  for (const page of window.read_pages || []) {
    const component = () => import('./ReadPage.vue')
    router.addRoute({
      path: '/' + page.route + '/view',
      name: page.label,
      meta: { viewKey: page.route + "-list" },
      component,
      props: { page },
    })
    router.addRoute({
      path: '/' + page.route + '/:record',
      name: page.route + '-detail',
      component,
      props: { page },
    })
  }

  for (const page of window.pages || []) {
    router.addRoute({
      path: '/' + page.route + '/view/:viewType(list)?',
      name: page.label,
      component: () => import('./RecordList.vue'),
      props: { page },
    })
    router.addRoute({
      path: '/' + page.route + '/:docname',
      name: page.doctype,
      component: () => import('./RecordPage.vue'),
      props: (route) => ({ page, docname: route.params.docname }),
    })
  }
}

export function getRegisteredNavigationItems() {
  return [
    ...(window.pages || []).filter((page) => page.sidebar),
    ...(window.read_pages || []),
  ].map((page) => ({
    label: page.label,
    icon: page.icon || FileTextIcon,
    route: page.label,
  }))
}
