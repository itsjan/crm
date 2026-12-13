// npm omits the documentation stories. Run this from a checkout of CRM with
// node frontend/scripts/prepare-theme-examples.mjs /path/to/frappe-ui-v1.0.0-rc.2
// then run vite build --mode theme-preview. Normal CRM builds need neither.
import { mkdir, readFile, writeFile, copyFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const frontend = fileURLToPath(new URL('../', import.meta.url))
const destination = path.join(frontend, '.theme-examples')
if (!process.argv[2]) throw new Error('Pass the matching Frappe UI source directory.')
const source = path.resolve(process.argv[2])
const pkg = JSON.parse(await readFile(path.join(source, 'package.json')))
const crm = JSON.parse(await readFile(path.join(frontend, 'package.json')))
if (pkg.name !== 'frappe-ui' || pkg.version !== crm.dependencies['frappe-ui']) {
  throw new Error('Use the exact Frappe UI release pinned by this CRM.')
}

// Names without a path use src/components/<name>/stories/<example>.vue.
// Compound components are exercised together with their parent.
const families = {
  Controls: {
    Button: 'InlineActions', Checkbox: 'HorizontalGroup', Radio: 'SettingsList',
    Switch: 'Icons', Slider: 'ValueCommit', Rating: 'ReviewForm', TextInput: 'EmailField',
    Textarea: 'CommentBox', Password: 'NewPassword', Select: 'OptionSlot',
    MultiSelect: 'Summary', Combobox: 'StatusPicker', FormControl: 'FieldList',
    FormLabel: 'ColorField', Duration: 'SlaPolicy', DatePicker: 'Examples',
    DateRangePicker: 'src/components/DatePicker/stories/Range',
    DateTimePicker: 'src/components/DatePicker/stories/DateTime', TimePicker: 'Basic',
    DateCalendar: 'src/components/DatePicker/stories/DateCalendar',
    DateRangeCalendar: 'src/components/DatePicker/stories/DateRangeCalendar',
    MultiEmailInput: 'experimental/MultiEmailInput/stories/Basic',
  },
  Navigation: {
    Tabs: 'Underline', TabButtons: 'ViewToggle', Breadcrumbs: 'PersonPath',
    Sidebar: 'Section', SidebarCard: 'src/components/Sidebar/stories/Card', SidebarRail: 'Default',
    PageHeader: 'Default', DesktopShell: 'ListDetail', MobileShell: 'Default',
    MobileNav: 'src/components/MobileShell/stories/AvatarTab', ScrollArea: 'Default',
    KeyboardShortcut: 'SearchTrigger', KeyboardShortcutsDialog: 'CustomLayout',
    SettingsDialog: 'PanelBasic', CommandPalette: 'experimental/CommandPalette/stories/Default',
  },
  Data: {
    Avatar: 'Assignees', Badge: 'ListStatus', Icon: 'Lucide', Divider: 'OlderComments',
    ItemListRow: 'StatusMenu', Tree: 'Example', Accordion: 'experimental/Accordion/stories/Default',
    List: 'src/molecules/list/stories/Columns', ListView: 'experimental/ListView/stories/CellSlot',
    Calendar: 'experimental/Calendar/stories/Examples', Editor: 'src/molecules/editor/stories/Inline',
    CodeEditor: 'src/molecules/code-editor/stories/Basic',
  },
  Feedback: {
    Alert: 'ThemedRows', ErrorMessage: 'SeveralMessages', Dialog: 'Wizard',
    Dropdown: 'Simple', ContextMenu: 'Simple', BottomSheet: 'Title', HoverCard: 'Example',
    Popover: 'FieldHelp', Tooltip: 'Shortcut', Toast: 'Quickstart', Skeleton: 'List',
    Spinner: 'LoadMore', LoadingText: 'Autosave', Progress: 'Storage', FrappeUIProvider: 'Default',
  },
  Charts: {
    AreaChart: 'AreaLatency', BarChart: 'BarGrouped', DonutChart: 'DonutShare',
    FunnelChart: 'FunnelStages', HeatmapChart: 'HeatmapTickets', LineChart: 'LineTrend',
    NumberCard: 'NumberKpis', SankeyChart: 'SankeySpend', ScatterChart: 'ScatterMarkets',
    ChartCard: 'States', ChartTooltip: 'TooltipCustom',
  },
}

for (const [category, examples] of Object.entries(families)) {
  const groupDir = path.join(destination, category)
  await mkdir(groupDir, { recursive: true })
  for (const [name, story] of Object.entries(examples)) {
    const file = story.includes('/') ? story : category === 'Charts' ? 'src/charts/stories/' + story : 'src/components/' + name + '/stories/' + story
    let vue = await readFile(path.join(source, file + '.vue'), 'utf8')
    // Resolve the upstream branch's relative imports against CRM's single
    // installed library so injection keys and component instances are shared.
    vue = vue.replaceAll("from '../../../utils/dayjs'", "from 'frappe-ui'")
      .replaceAll("from '..'", file.startsWith('experimental/') ? "from 'frappe-ui/experimental'" : "from 'frappe-ui'")
      .replace(/import (Date(?:Range)?Calendar) from '\.\.\/\1\.vue'/g, "import { $1 } from 'frappe-ui/experimental'")
      .replace(/import type [^\n]+ from '\.\.\/types'/g, '')
    await writeFile(path.join(groupDir, name + '.vue'), vue)
  }
}
await copyFile(path.join(source, 'license.md'), path.join(destination, 'license.md'))
