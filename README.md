# ts-ascii-table

Zero-dependency ASCII table renderer for Node.js CLI apps.

## Features

- 🎯 Auto-width columns with configurable min/max
- ↔️ Left / center / right alignment per column
- 🎨 Multiple border presets: rounded, classic, markdown, none — or define your own
- 📏 Customizable cell padding
- 🧩 Header show/hide toggle
- 📦 Zero dependencies
- 💪 Full TypeScript strict mode

## Install

```bash
npm install ts-ascii-table
```

## Quick Start

```typescript
import { createTable } from 'ts-ascii-table';

const table = createTable({
  columns: [
    { title: 'Name', align: 'left' },
    { title: 'Age', align: 'right' },
    { title: 'City', align: 'center' },
  ],
});

table.addRow('Alice', 30, 'New York');
table.addRow('Bob', 25, 'Los Angeles');

console.log(table.toString());
```

Output:

```
╭──────────────┬─────┬──────────────╮
│ Name         │ Age │ City         │
├──────────────┼─────┼──────────────┤
│ Alice        │  30 │ New York     │
│ Bob          │  25 │ Los Angeles  │
╰──────────────┴─────┴──────────────╯
```

## Border Presets

```typescript
createTable({ border: 'rounded' });  // ╭ ─ ┬ ╮ │
createTable({ border: 'classic' });  // + - + + |
createTable({ border: 'markdown' }); // | - | |
createTable({ border: 'none' });     // (space-based)
```

## API

### `new AsciiTable(options?)` / `createTable(options?)`

| Option        | Type                        | Default     | Description                    |
|---------------|-----------------------------|-------------|--------------------------------|
| `columns`     | `ColumnDef[]`               | `[]`        | Column definitions             |
| `border`      | `BorderPreset \| BorderStyle` | `'rounded'` | Border style                   |
| `padding`     | `number`                    | `1`         | Cell padding in spaces         |
| `showHeader`  | `boolean`                   | `true`      | Show column headers            |
| `autoColumns` | `boolean`                   | `false`     | Auto-detect from first row     |

### `ColumnDef`

| Property   | Type               | Default   |
|------------|--------------------|-----------|
| `title`    | `string`           | required  |
| `align`    | `'left'|'center'|'right'` | `'left'` |
| `width`    | `number`           | auto      |
| `minWidth` | `number`           | `3`       |
| `maxWidth` | `number`           | `40`      |

### Methods

- `addRow(...values)` — Add a row
- `addRows(rows)` — Add multiple rows
- `render()` — Returns `RenderResult` with `toString()`, `lines`, `width`
- `toString()` — Shortcut for `render().toString()`
- `getColumns()` — Get column definitions
- `getRowCount()` — Get number of data rows

## License

MIT
