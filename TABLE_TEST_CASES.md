# Comprehensive Table Test Cases

This document tests the interaction between Markdown tables and page separators.

## Test 1: Basic Table (No Page Break)

| Column 1 | Column 2 | Column 3 |
|----------|----------|----------|
| Data 1   | Data 2   | Data 3   |
| Data 4   | Data 5   | Data 6   |

The table above should render correctly.

---

## Test 2: Table After Page Separator

This is page 2. The previous `---` should have created a page break.

| Feature | Status |
|---------|--------|
| Tables  | ✓      |
| Pages   | ✓      |

---

## Test 3: Multiple Tables on Same Page

First table:

| A | B |
|---|---|
| 1 | 2 |

Second table:

| X | Y | Z |
|---|---|---|
| 7 | 8 | 9 |

Both tables should display correctly.

---

## Test 4: Alignment Testing

| Left Aligned | Center Aligned | Right Aligned |
|:-------------|:--------------:|--------------:|
| Left         | Center         | Right         |
| Text         | Text           | Text          |
| 123          | 456            | 789           |

---

## Test 5: Tables with Code and Formatting

| Keyboard Shortcuts | Description |
|-------------------|-------------|
| `Ctrl` + `C` | Copy text |
| `Ctrl` + `V` | Paste text |
| `Ctrl` + **`B`** | Bold text |
| *`Ctrl`* + `I` | *Italic* text |

---

## Test 6: Edge Case - Dash-Heavy Content

This tests that regular dashes don't break pages:

Regular text with dashes -- these are just dashes.

| Header |
|--------|
| Cell   |

More text with -- dashes -- in it.

The dashes in the table separator (`|--------|`) should NOT create a page break.

---

## Test 7: Wide Tables

| Col 1 | Col 2 | Col 3 | Col 4 | Col 5 | Col 6 |
|-------|-------|-------|-------|-------|-------|
| A1    | B1    | C1    | D1    | E1    | F1    |
| A2    | B2    | C2    | D2    | E2    | F2    |
| A3    | B3    | C3    | D3    | E3    | F3    |

---

## Test 8: Empty Cells

| Header 1 | Header 2 | Header 3 |
|----------|----------|----------|
| Data     |          | Data     |
|          | Data     |          |
| Data     | Data     | Data     |

---

## Test 9: Table Immediately Before Page Break

| Last | Table |
|------|-------|
| On   | Page  |

---

## Test 10: First Content on Page is Table

| First | Content |
|-------|---------|
| Is    | Table   |

This is the final test case.
