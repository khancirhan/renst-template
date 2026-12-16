# `<table>`

What it holds, in one paragraph, and which screens and endpoints read and write it.

```
<table>
  id           uuid PK (v7)
  tenant_id    uuid not null → tenant
  …
  created_at   timestamptz not null
  updated_at   timestamptz not null
  deleted_at   timestamptz            -- soft delete
```

Indexes and constraints: `<table>_tenant_name_uq` unique (tenant_id, lower(name)) where deleted_at is null; …
Access (RLS pattern, or the Mongo equivalent): tenant / read-only / append-only.

## Decisions

A short section per non-obvious choice: what, and why.

## Deliberately not here

Columns considered and left out, and why. Adding a nullable column later is cheap.

## Open questions
