# Working agreement: read this before any design or build task

Every skill points here. It holds what is the same whatever you build: **where you must stop, and what you owe
when you are done.** The hierarchy of truth and the standing rules are in `CLAUDE.md`; read them as part of this.

## 1. The three gates

A gate is a full stop: produce the named output, then wait. Never "produce it and carry on assuming approval".

### Gate 1: Plan, before any file is written

```
PLAN
Reading:      the files I actually read, by path
Contract:     the exact fields/endpoints I am building against
Precedent:    the existing module or feature I am matching, by path
Building:     every file I will add or change, one line each, with its purpose
Tests:        the spec / screen test cases I will add
Not building: what I am deliberately leaving out
Deviations:   where the design and the contract or the existing code disagree, and which I followed
Design choices: no mockup? the layout and copy I chose, from the user's description or the existing UI
Questions:    anything the docs do not settle
```

If `Questions` is non-empty, the answers come before the work, not after.

### Gate 2: Ambiguity, any time

The moment you are **choosing** (a field name the contract doesn't give, a state the design doesn't draw, a
permission key that doesn't exist, two reasonable shapes), stop and ask. Don't pick the sensible default and mention
it later. This includes improvements: propose them; don't implement them and announce it afterwards.

### Gate 3: Report, before saying it is done

```
REPORT
Built:          every file created or changed, one line each
Contract:       which fields/endpoints are wired, and any left unwired
Design vs contract: everything the design wanted that the contract doesn't carry, and what I rendered instead
                ("no mockup: built from your description and the items layout" when there was none)
Deviations:     where I followed existing code over the design, and why
Verified:       the commands I ran and what they printed (not "it compiles")
Unsure:         what I decided on my own, and what to look at
Noticed:        anything wrong elsewhere that I did not touch
```

"It compiles" and "it returned 200" are not verification. Say plainly what you could not verify.

## 2. Two more rules

- **Don't assume existing code is correct.** If it contradicts the docs, say so under `Noticed`; don't fix it as
  part of this work unless agreed.
- **A new convention is written down in the same change**: the relevant doc, plus a numbered row in
  `docs/DECISIONS.md`. A rule that exists only in code will drift.
