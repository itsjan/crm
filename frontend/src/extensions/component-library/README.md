# CRM component library

Open the avatar menu and choose **Component library** below **My settings**.
The desktop menu and the /crm/components route use the CRM System Manager check.
The samples are static frontend code with no privileged data. Each API must
enforce its own permissions independently of the UI.

The examples directory contains adapted Frappe UI v1.0.0-rc.2 stories
from https://github.com/frappe/frappe-ui (see examples/license.md).
The npm package omits stories. Imports use the installed UI package so Vue
injection keys match. The regular Vite build loads examples on demand.

Run e2e/tests/component-library.spec.ts with the default Administrator setup.
Set CRM_SALES_USER and CRM_SALES_PASSWORD for the second, restricted browser
context. The test expects English user menus.
