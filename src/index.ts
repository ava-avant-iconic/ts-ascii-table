// ts-ascii-table — Zero-dependency ASCII table renderer for CLI apps

// ── Types ────────────────────────────────────────────────────────────────

export type HorizontalAlignment = 'left' | 'center' | 'right';

export interface ColumnDef {
  /** Column header text */
  title: string;
  /** Horizontal alignment (default: 'left') */
  align?: HorizontalAlignment;
  /** Fixed column width (chars). Auto-calculated if omitted */
  width?: number;
  /** Max width when auto-sizing (default: 40) */
  maxWidth?: number;
  /** Min width when auto-sizing (default: 3) */
  minWidth?: number;
}

export interface BorderStyle {
  readonly topLeft: string;
  readonly topRight: string;
  readonly topMid: string;
  readonly top: string;
  readonly bottomLeft: string;
  readonly bottomRight: string;
  readonly bottomMid: string;
  readonly bottom: string;
  readonly midLeft: string;
  readonly midRight: string;
  readonly midMid: string;
  readonly mid: string;
  readonly left: string;
  readonly right: string;
  readonly middle: string;
}

export type BorderPreset = 'rounded' | 'classic' | 'markdown' | 'none';

export interface TableOptions {
  /** Border style preset or custom BorderStyle (default: 'rounded') */
  border?: BorderPreset | BorderStyle;
  /** Padding inside each cell (default: 1) */
  padding?: number;
  /** Whether to include header row (default: true) */
  showHeader?: boolean;
  /** Column definitions (required unless using autoColumns) */
  columns?: ColumnDef[];
  /** Auto-detect columns from first row object keys (default: false) */
  autoColumns?: boolean;
}

export interface RenderResult {
  /** Rendered table as a single string */
  toString(): string;
  /** Individual lines of the rendered table */
  readonly lines: readonly string[];
  /** Total width of the table in characters */
  readonly width: number;
}

// ── Border presets ───────────────────────────────────────────────────────

const BORDERS: Record<BorderPreset, BorderStyle> = {
  rounded: {
    topLeft: '╭', topRight: '╮', topMid: '┬', top: '─',
    bottomLeft: '╰', bottomRight: '╯', bottomMid: '┴', bottom: '─',
    midLeft: '├', midRight: '┤', midMid: '┼', mid: '─',
    left: '│', right: '│', middle: '│',
  },
  classic: {
    topLeft: '+', topRight: '+', topMid: '+', top: '-',
    bottomLeft: '+', bottomRight: '+', bottomMid: '+', bottom: '-',
    midLeft: '+', midRight: '+', midMid: '+', mid: '-',
    left: '|', right: '|', middle: '|',
  },
  markdown: {
    topLeft: '|', topRight: '|', topMid: '|', top: '-',
    bottomLeft: '|', bottomRight: '|', bottomMid: '|', bottom: '-',
    midLeft: '|', midRight: '|', midMid: '|', mid: '-',
    left: '|', right: '|', middle: '|',
  },
  none: {
    topLeft: ' ', topRight: ' ', topMid: ' ', top: ' ',
    bottomLeft: ' ', bottomRight: ' ', bottomMid: ' ', bottom: ' ',
    midLeft: ' ', midRight: ' ', midMid: ' ', mid: ' ',
    left: ' ', right: ' ', middle: ' ',
  },
};

// ── Helpers ──────────────────────────────────────────────────────────────

function pad(value: string, width: number, align: HorizontalAlignment): string {
  if (value.length >= width) return value.slice(0, width);
  const gap = width - value.length;
  switch (align) {
    case 'right':
      return ' '.repeat(gap) + value;
    case 'center': {
      const left = Math.floor(gap / 2);
      return ' '.repeat(left) + value + ' '.repeat(gap - left);
    }
    default:
      return value + ' '.repeat(gap);
  }
}

function stripAnsi(str: string): string {
  // eslint-disable-next-line no-control-regex
  return str.replace(/\x1b\[[0-9;]*m/g, '');
}

function visualLen(str: string): number {
  return stripAnsi(str).length;
}

function resolveBorderStyle(style: BorderPreset | BorderStyle): BorderStyle {
  if (typeof style === 'string') return BORDERS[style];
  return style;
}

// ── Main class ───────────────────────────────────────────────────────────

export class AsciiTable {
  private readonly columns: ColumnDef[];
  private readonly rows: string[][];
  private readonly border: BorderStyle;
  private readonly padding: number;
  private readonly showHeader: boolean;
  private readonly colWidths: number[];

  constructor(opts: TableOptions = {}) {
    this.border = resolveBorderStyle(opts.border ?? 'rounded');
    this.padding = opts.padding ?? 1;
    this.showHeader = opts.showHeader ?? true;
    this.columns = opts.columns ?? [];
    this.rows = [];
    this.colWidths = [];

    if (this.columns.length > 0) {
      this.colWidths = this.columns.map((c) => c.width ?? this.titleWidth(c));
    }
  }

  /** Add a row of values */
  addRow(...values: (string | number | boolean | null | undefined)[]): this {
    const strValues = values.map((v) => (v === null || v === undefined ? '' : String(v)));

    // Auto-detect columns from first row
    if (this.columns.length === 0) {
      const cols = strValues.map<ColumnDef>((_, i) => ({ title: `Col ${i + 1}` }));
      this.columns.push(...cols);
      this.colWidths.push(...cols.map((c) => this.titleWidth(c)));
    }

    // Expand column widths if needed
    for (let i = 0; i < strValues.length; i++) {
      if (i >= this.columns.length) {
        this.columns.push({ title: `Col ${i + 1}` });
        this.colWidths.push(this.titleWidth(this.columns[i]));
      }
      const contentLen = visualLen(strValues[i]);
      if (contentLen > this.colWidths[i]) {
        const col = this.columns[i];
        const maxW = col.maxWidth ?? 40;
        this.colWidths[i] = Math.min(contentLen, maxW);
      }
    }

    // Pad row to column count
    while (strValues.length < this.columns.length) {
      strValues.push('');
    }

    this.rows.push(strValues);
    return this;
  }

  /** Add multiple rows at once */
  addRows(rows: (string | number | boolean | null | undefined)[][]): this {
    for (const row of rows) {
      this.addRow(...row);
    }
    return this;
  }

  /** Render the table */
  render(): RenderResult {
    const lines: string[] = [];
    const pad = this.padding;
    const b = this.border;

    if (this.columns.length === 0) {
      return { toString: () => '', lines: [], width: 0 };
    }

    const totalWidth = this.totalWidth();

    // Top border
    lines.push(this.horizontalLine(b.topLeft, b.topMid, b.topRight, b.top));

    // Header
    if (this.showHeader) {
      lines.push(this.dataLine(this.columns.map((c) => c.title)));
      lines.push(this.horizontalLine(b.midLeft, b.midMid, b.midRight, b.mid));
    }

    // Rows
    for (let r = 0; r < this.rows.length; r++) {
      lines.push(this.dataLine(this.rows[r]));
      if (r < this.rows.length - 1) {
        lines.push(this.horizontalLine(b.midLeft, b.midMid, b.midRight, b.mid));
      }
    }

    // Bottom border
    lines.push(this.horizontalLine(b.bottomLeft, b.bottomMid, b.bottomRight, b.bottom));

    const result = lines.join('\n');
    return {
      toString: () => result,
      lines,
      width: totalWidth,
    };
  }

  /** Convenience: render and return string */
  toString(): string {
    return this.render().toString();
  }

  /** Get column definitions */
  getColumns(): readonly ColumnDef[] {
    return this.columns;
  }

  /** Get number of rows */
  getRowCount(): number {
    return this.rows.length;
  }

  // ── Private ──────────────────────────────────────────────────────────

  private titleWidth(col: ColumnDef): number {
    const minW = col.minWidth ?? 3;
    const maxW = col.maxWidth ?? 40;
    const headerLen = visualLen(col.title);
    return Math.max(minW, Math.min(headerLen, maxW));
  }

  private totalWidth(): number {
    const pad = this.padding * 2;
    const colTotal = this.colWidths.reduce((s, w) => s + w + pad, 0);
    // borders: left + (middle * (cols-1)) + right
    return colTotal + this.columns.length + 1; // 1-char borders
  }

  private horizontalLine(
    left: string, mid: string, right: string, fill: string,
  ): string {
    const pad = this.padding;
    const parts = this.colWidths.map((w) => fill.repeat(w + pad * 2));
    return left + parts.join(mid) + right;
  }

  private dataLine(values: string[]): string {
    const cellPad = this.padding;
    const padStr = ' '.repeat(cellPad);
    const b = this.border;
    const cells = values.map((val, i) => {
      const col = this.columns[i];
      const align = col?.align ?? 'left';
      const width = this.colWidths[i] ?? 10;
      const content = pad(val, width, align);
      return padStr + content + padStr;
    });
    return b.left + cells.join(b.middle) + b.right;
  }
}

// ── Convenience factory ──────────────────────────────────────────────────

export function createTable(options?: TableOptions): AsciiTable {
  return new AsciiTable(options);
}
