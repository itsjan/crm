// The chart of a record page's details panel, from the config an editor sends through
// `showChart`: the CRM dashboard's donut keys (`title`, `data`, `categoryColumn`,
// `valueColumn`) plus `colorColumn` and `borderColumn`, which name a CSS custom property
// per row, and `centerLabel`.
//
// frappe-ui's DonutChart sorts its slices by value and colours them in that order, so the
// rows are sorted here, ties in the given order, and the palette follows them: each row
// keeps its colour whatever the counts. A row without a colour, or whose property has no
// value, takes the CRM's chart colour of its place, `--chart-categorical-<n>`.
//
// `read(property)` gives the property's colour, or '' when it has no value.
export function detailsChart(config, read) {
  const { categoryColumn, valueColumn, colorColumn, borderColumn } = config
  const property = (row, column) =>
    (column && row[column] && read(row[column])) || ''
  const list = (config.data || []).map((row, index) => ({
    row,
    label: row[categoryColumn],
    value: Math.max(Number(row[valueColumn]) || 0, 0),
    color:
      property(row, colorColumn) ||
      read(`--chart-categorical-${(index % 10) + 1}`),
    border: property(row, borderColumn),
  }))
  const sorted = [...list].sort((a, b) => b.value - a.value)
  return {
    list,
    rows: sorted.map(({ row, value }) => ({ ...row, [valueColumn]: value })),
    palette: sorted.map(({ color }) => color),
    total: list.reduce((sum, item) => sum + item.value, 0),
    // The ring cannot edge one slice: while a row with an edge counts, the ring is outlined.
    outline: list.find((item) => item.border && item.value > 0)?.border || '',
  }
}
