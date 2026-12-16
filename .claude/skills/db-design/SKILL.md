---
name: db-design
description: Use when designing a new table or collection, or reviewing an existing one before it is built — "design the invoices table", "what columns do we need for X", schema, index, relationship design. One table at a time, discussion first; produces docs/database/<table>.md. Never writes migrations or code.
user-invocable: true
---

# Database design

**One table at a time, and the discussion is the point.** Read `prompts/WORKING-AGREEMENT.md`, then
`prompts/db-tables.md` (the analysis wanted per table). This skill writes no code, migration or schema file.

## 1. Read

`docs/database.md` (conventions, and which database this project chose in `DECISIONS.md`), the existing docs in
`docs/database/`, neighbouring tables, and how the rows will be read (the screens and contracts): access patterns
justify indexes. `docs/database/_TEMPLATE.md` is the output format.

## 2. Analyse the one table

All eight points of `prompts/db-tables.md`.

## 3. Propose the small version

Only the columns current scope reads. No future-proofing, no column for a module nobody has built: adding a nullable
column later is cheap. The same cut for whole tables. Name what you left out and why.

## 4. GATE: stop, and actually discuss

Present the analysis for this one table and wait, possibly over several turns. Don't move to the next table and
don't write the doc. A multiple-choice question is fine for one binary business call; it is not the discussion.

## 5. Once settled

Write `docs/database/<table>.md` (with *Deliberately not here* and *Open questions*) and propose the
`docs/DECISIONS.md` rows. The schema and migration are a separate step (`backend-feature`).
