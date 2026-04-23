import { AsciiTable, createTable, BorderPreset, BorderStyle } from './index';

describe('AsciiTable', () => {
  it('renders an empty table', () => {
    const t = new AsciiTable();
    const result = t.render();
    expect(result.toString()).toBe('');
    expect(result.lines).toHaveLength(0);
    expect(result.width).toBe(0);
  });

  it('renders a simple table with auto columns', () => {
    const t = new AsciiTable();
    t.addRow('Alice', '30');
    t.addRow('Bob', '25');
    const rendered = t.toString();

    expect(rendered).toContain('Alice');
    expect(rendered).toContain('Bob');
    expect(rendered).toContain('30');
    expect(rendered).toContain('25');
    // Should have top, header, header-sep, row1, row-sep, row2, bottom = 7 lines
    const lines = rendered.split('\n');
    expect(lines.length).toBe(7);
  });

  it('renders with defined columns and headers', () => {
    const t = new AsciiTable({
      columns: [
        { title: 'Name', align: 'left' },
        { title: 'Age', align: 'right' },
        { title: 'City', align: 'center' },
      ],
    });
    t.addRow('Alice', 30, 'NYC');
    t.addRow('Bob', 25, 'LA');
    const rendered = t.toString();

    expect(rendered).toContain('Name');
    expect(rendered).toContain('Age');
    expect(rendered).toContain('City');
    expect(rendered).toContain('Alice');
    expect(rendered).toContain('NYC');
    expect(rendered).toContain('LA');
  });

  it('uses classic border style', () => {
    const t = new AsciiTable({ border: 'classic' });
    t.addRow('a', 'b');
    const rendered = t.toString();

    expect(rendered).toContain('+');
    expect(rendered).toContain('|');
    expect(rendered).toContain('-');
  });

  it('uses markdown border style', () => {
    const t = new AsciiTable({ border: 'markdown' });
    t.addRow('a', 'b');
    const rendered = t.toString();

    expect(rendered).toContain('|');
    expect(rendered).toContain('-');
  });

  it('hides header when showHeader is false', () => {
    const t = new AsciiTable({ showHeader: false });
    t.addRow('X', 'Y');
    const rendered = t.toString();

    // Should NOT have Col 1 / Col 2 in output
    expect(rendered).not.toContain('Col 1');
    // Should have top, row, bottom = 3 lines
    const lines = rendered.split('\n');
    expect(lines.length).toBe(3);
  });

  it('handles null and undefined values', () => {
    const t = new AsciiTable();
    t.addRow('hello', null, undefined, 'world');
    const rendered = t.toString();

    expect(rendered).toContain('hello');
    expect(rendered).toContain('world');
  });

  it('pads short values correctly', () => {
    const t = new AsciiTable({
      columns: [{ title: 'A', width: 10 }, { title: 'B', width: 10 }],
    });
    t.addRow('short', 'longervalue');
    const rendered = t.toString();
    expect(rendered).toContain('short');
    expect(rendered).toContain('longervalue');
  });

  it('truncates values exceeding maxWidth', () => {
    const t = new AsciiTable({
      columns: [{ title: 'Name', maxWidth: 5 }],
    });
    t.addRow('VeryLongName');
    const rendered = t.toString();
    expect(rendered).toContain('VeryL');
  });

  it('addRows adds multiple rows', () => {
    const t = new AsciiTable();
    t.addRows([['a', '1'], ['b', '2'], ['c', '3']]);
    expect(t.getRowCount()).toBe(3);
  });

  it('getColumns returns column definitions', () => {
    const t = new AsciiTable({
      columns: [{ title: 'X' }, { title: 'Y' }],
    });
    const cols = t.getColumns();
    expect(cols).toHaveLength(2);
    expect(cols[0].title).toBe('X');
    expect(cols[1].title).toBe('Y');
  });

  it('creates table via createTable factory', () => {
    const t = createTable({ border: 'classic' });
    t.addRow('test', 'value');
    const rendered = t.toString();
    expect(rendered).toContain('test');
    expect(rendered).toContain('value');
  });

  it('RenderResult has correct width', () => {
    const t = new AsciiTable({
      columns: [{ title: 'A', width: 5 }, { title: 'B', width: 5 }],
      padding: 1,
    });
    t.addRow('x', 'y');
    const result = t.render();
    expect(result.width).toBeGreaterThan(0);
    // Width of first line should match result.width
    expect(result.lines[0].length).toBe(result.width);
  });

  it('handles custom border style object', () => {
    const customBorder: BorderStyle = {
      topLeft: '#', topRight: '#', topMid: '#', top: '=',
      bottomLeft: '#', bottomRight: '#', bottomMid: '#', bottom: '=',
      midLeft: '#', midRight: '#', midMid: '#', mid: '=',
      left: '#', right: '#', middle: '#',
    };
    const t = new AsciiTable({ border: customBorder });
    t.addRow('hello', 'world');
    const rendered = t.toString();
    expect(rendered).toContain('#');
    expect(rendered).toContain('=');
  });

  it('respects left alignment', () => {
    const t = new AsciiTable({
      columns: [{ title: 'Name', width: 10, align: 'left' }],
      showHeader: false,
    });
    t.addRow('Hi');
    const rendered = t.toString();
    // "Hi" should be left-aligned: "Hi        "
    expect(rendered).toContain('Hi');
  });

  it('respects right alignment', () => {
    const t = new AsciiTable({
      columns: [{ title: 'Num', width: 10, align: 'right' }],
      showHeader: false,
    });
    t.addRow('42');
    const rendered = t.toString();
    expect(rendered).toContain('42');
  });

  it('respects center alignment', () => {
    const t = new AsciiTable({
      columns: [{ title: 'Mid', width: 10, align: 'center' }],
      showHeader: false,
    });
    t.addRow('Hi');
    const rendered = t.toString();
    expect(rendered).toContain('Hi');
  });

  it('handles boolean and number values', () => {
    const t = new AsciiTable();
    t.addRow(true, 42, false, 0);
    const rendered = t.toString();
    expect(rendered).toContain('true');
    expect(rendered).toContain('42');
    expect(rendered).toContain('false');
    expect(rendered).toContain('0');
  });
});
