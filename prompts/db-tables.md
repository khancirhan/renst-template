# Reviewing one table

One table at a time. For the table given, cover:

1. **What it does** and its place in the system.
2. **Every field**: what it means, why it exists, what reads it, realistic example values; explain anything
   non-obvious.
3. **Keep / remove / rename / add**, with a reason for each: redundant fields, missing fields, relationships,
   constraints, indexes.
4. **Future modules**: does it hold up as the product grows? What would force a migration later?
5. **Relationships** with other tables, and what could bite later.
6. **Tenancy**: multi-tenant, multi-location, sharing across tenants, where relevant.
7. **Audit and lifecycle**: timestamps, created/updated by, soft delete, status vs derived state, history,
   unique constraints (live rows only), indexing for the real access patterns, isolation.
8. **A recommended version**, against the conventions in `docs/database.md`. Don't change code yet.

Don't assume the current design is correct. Don't redesign unrelated tables unless a dependency needs it; if
something belongs in another table, say so. Name important missing concepts. Ask when a decision depends on business
requirements.
