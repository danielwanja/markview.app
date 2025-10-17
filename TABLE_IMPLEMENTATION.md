# Markdown Table Implementation Documentation

## Problem Statement

The application uses three dashes (`---`) as page separators. However, Markdown tables also use dashes in their header separator rows (e.g., `|-----|--------|`), creating a conflict where table separators were being incorrectly interpreted as page breaks.

## Solution Overview

The solution implements two key components:

### 1. Smart Page Splitter (`src/utils/pageSplitter.ts`)

**Algorithm:**
- Iterates through markdown content line by line
- When encountering a line with only `---`:
  - Checks the previous line for pipe characters (`|`)
  - Checks the next line for pipe characters (`|`)
  - If pipes are found in adjacent lines, treats it as a table separator
  - If no pipes are found, treats it as a page separator
- Only splits pages on standalone `---` lines

**Key Logic:**
```typescript
if (trimmedLine === '---') {
  const prevLine = i > 0 ? lines[i - 1].trim() : '';
  const nextLine = i < lines.length - 1 ? lines[i + 1].trim() : '';

  const isTableSeparator =
    prevLine.includes('|') ||
    nextLine.includes('|');

  if (!isTableSeparator) {
    // This is a page separator
    // Create new page
  }
}
```

### 2. Table Parser (`src/components/MarkdownRenderer.tsx`)

**Features:**
- Detects table structure by looking for pipe characters and separator rows
- Supports column alignment (`:---`, `:---:`, `---:`)
- Handles various table formats
- Preserves inline formatting (code, bold, italic) within cells

**Detection Pattern:**
```typescript
line.includes('|') &&
nextLine.match(/^\s*\|?[\s:-]+\|[\s|:-]+\|?\s*$/)
```

This regex matches:
- Optional leading pipe: `\|?`
- Whitespace, colons, and dashes: `[\s:-]+`
- Required pipe separator: `\|`
- More separators: `[\s|:-]+`
- Optional trailing pipe: `\|?`

**Alignment Support:**
- `:---` → Left aligned
- `:---:` → Center aligned
- `---:` → Right aligned
- `---` → Default (left aligned)

## Implementation Details

### Files Modified

1. **`src/utils/pageSplitter.ts`** (New)
   - Exports `splitIntoPages()` function
   - Replaces simple `.split('---')` logic
   - Context-aware page splitting

2. **`src/App.tsx`**
   - Imports `splitIntoPages` utility
   - Replaces `content.split('---')` with `splitIntoPages(content)`
   - Applied to both URL-loaded and dropped files

3. **`src/components/MarkdownRenderer.tsx`**
   - Added `parseMarkdownTables()` function
   - Called before other markdown parsing
   - Generates HTML table structure with Tailwind CSS classes

### CSS Classes Applied

Tables use the following Tailwind classes:
- `min-w-full` - Full width tables
- `my-6` - Vertical margin
- `border-collapse` - Clean borders
- `border border-current` - Theme-adaptive borders
- `px-4 py-2` - Cell padding
- `text-left/center/right` - Alignment support

## Test Cases Covered

1. **Basic Tables** - Simple two-column tables
2. **Alignment** - Left, center, and right alignment
3. **Complex Content** - Code blocks, bold, italic within cells
4. **Multiple Tables** - Multiple tables on same page
5. **Page Boundaries** - Tables before/after `---` separators
6. **Edge Cases** - Empty cells, wide tables, first/last content

## Browser Compatibility

The implementation uses:
- Standard JavaScript string methods
- Regex for pattern matching
- No external dependencies for table parsing
- Works in all modern browsers

## Performance Considerations

- Single-pass parsing for page splitting
- Efficient line-by-line processing
- Table parsing is O(n) where n is number of lines
- No recursive operations

## Error Handling

- Gracefully handles malformed tables
- Falls back to treating dashes as page separators if no pipes detected
- Empty content returns single page

## Usage Examples

### Example 1: Basic Table
```markdown
| Column 1 | Column 2 |
|----------|----------|
| Data 1   | Data 2   |
```

### Example 2: Table with Page Separator
```markdown
| Table 1 |
|---------|
| Data    |

---

| Table 2 |
|---------|
| Data    |
```

### Example 3: Aligned Columns
```markdown
| Left | Center | Right |
|:-----|:------:|------:|
| A    | B      | C     |
```

## Future Enhancements

Potential improvements:
1. Support for table captions
2. Rowspan/colspan support
3. Sortable columns
4. Export tables to CSV
5. Table-specific search/filter

## Testing

Two test files are provided:
- `TEST_TABLES.md` - Basic functionality tests
- `TABLE_TEST_CASES.md` - Comprehensive edge case testing

To test:
1. Drop test file into application
2. Navigate pages with arrow keys
3. Verify tables render correctly
4. Verify page separators work as expected
