import { detailsChart } from '@/extensions/detailsChart'

// A fake reader: the properties that have a value, and '' for the rest.
const values = {
  '--status-a': 'rgb(1, 1, 1)',
  '--status-b': 'rgb(2, 2, 2)',
  '--status-c': 'rgb(3, 3, 3)',
  '--status-c-edge': 'rgb(4, 4, 4)',
  '--chart-categorical-1': 'rgb(101, 0, 0)',
  '--chart-categorical-2': 'rgb(102, 0, 0)',
  '--chart-categorical-3': 'rgb(103, 0, 0)',
}
const read = (property) => values[property] || ''

function config(data, columns = {}) {
  return {
    title: 'Status',
    data,
    categoryColumn: 'status',
    valueColumn: 'count',
    colorColumn: 'color',
    borderColumn: 'border',
    centerLabel: 'Items',
    ...columns,
  }
}

const rows = [
  { status: 'A', count: 1, color: '--status-a' },
  { status: 'B', count: 5, color: '--status-b' },
  { status: 'C', count: 3, color: '--status-c', border: '--status-c-edge' },
]

describe('detailsChart', () => {
  it('sorts the rows largest first and the palette follows them', () => {
    const chart = detailsChart(config(rows), read)
    expect(chart.rows.map((row) => row.status)).toEqual(['B', 'C', 'A'])
    expect(chart.palette).toEqual(['rgb(2, 2, 2)', 'rgb(3, 3, 3)', 'rgb(1, 1, 1)'])
    expect(chart.total).toBe(9)
  })

  it('lists the rows as text in the order given, each with its own colour', () => {
    const chart = detailsChart(config(rows), read)
    expect(chart.list.map(({ label, value, color }) => [label, value, color])).toEqual([
      ['A', 1, 'rgb(1, 1, 1)'],
      ['B', 5, 'rgb(2, 2, 2)'],
      ['C', 3, 'rgb(3, 3, 3)'],
    ])
  })

  it('keeps each colour with its row when the order of the counts changes', () => {
    const before = detailsChart(config(rows), read)
    const after = detailsChart(
      config(rows.map((row) => ({ ...row, count: row.status === 'A' ? 9 : row.count }))),
      read,
    )
    const colorOf = (chart) =>
      Object.fromEntries(chart.rows.map((row, i) => [row.status, chart.palette[i]]))
    expect(after.rows[0].status).toBe('A')
    expect(colorOf(after)).toEqual(colorOf(before))
  })

  it('keeps ties in the order given', () => {
    const tied = [
      { status: 'A', count: 2, color: '--status-a' },
      { status: 'B', count: 0, color: '--status-b' },
      { status: 'C', count: 2, color: '--status-c' },
    ]
    const chart = detailsChart(config(tied), read)
    expect(chart.rows.map((row) => row.status)).toEqual(['A', 'C', 'B'])
    expect(chart.palette).toEqual(['rgb(1, 1, 1)', 'rgb(3, 3, 3)', 'rgb(2, 2, 2)'])
  })

  it("gives the CRM's chart colour of its place to a row without a colour column", () => {
    const chart = detailsChart(config(rows, { colorColumn: undefined }), read)
    expect(chart.list.map((item) => item.color)).toEqual([
      'rgb(101, 0, 0)',
      'rgb(102, 0, 0)',
      'rgb(103, 0, 0)',
    ])
    expect(chart.palette).toEqual(['rgb(102, 0, 0)', 'rgb(103, 0, 0)', 'rgb(101, 0, 0)'])
  })

  it("gives the CRM's chart colour of its place to a property that has no value", () => {
    const chart = detailsChart(
      config([
        { status: 'A', count: 1, color: '--status-a' },
        { status: 'B', count: 1, color: '--undefined' },
      ]),
      read,
    )
    expect(chart.list.map((item) => item.color)).toEqual([
      'rgb(1, 1, 1)',
      'rgb(102, 0, 0)',
    ])
  })

  it('edges a row that names an edge, and outlines the ring while that row counts', () => {
    const chart = detailsChart(config(rows), read)
    expect(chart.list.map((item) => item.border)).toEqual(['', '', 'rgb(4, 4, 4)'])
    expect(chart.outline).toBe('rgb(4, 4, 4)')
    const none = detailsChart(
      config(rows.map((row) => ({ ...row, count: row.status === 'C' ? 0 : row.count }))),
      read,
    )
    expect(none.outline).toBe('')
    expect(none.list[2].border).toBe('rgb(4, 4, 4)')
  })

  it('counts a missing or negative value as zero, so the chart and the list agree', () => {
    const chart = detailsChart(
      config([{ status: 'A', count: -1 }, { status: 'B', count: '2' }, { status: 'C' }]),
      read,
    )
    expect(chart.rows.map((row) => [row.status, row.count])).toEqual([
      ['B', 2],
      ['A', 0],
      ['C', 0],
    ])
    expect(chart.total).toBe(2)
  })
})
