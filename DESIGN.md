# Copico — landing page design notes

**Subject.** Copico is an agentic IDE: the agent works *inside* the editor
beside the human, not in a chat panel bolted onto it. The page's single job is
to make a developer want to install it and start a session.

**Signature.** The *agent cursor* — a green block caret that types, edits, and
marks the page wherever the agent is acting. It is the page favicon, it types
the prompt in the hero session, it makes the edit in the interactive diff, and
it sits in the statusbar. It embodies the product: a second pair of hands in
the same editor.

**Color is semantic.** The page is near-monochrome (blue-black ink, cool paper,
hairlines). Green is used only where the agent acts; red only where a diff
deletes. No decorative color anywhere.

**Type.** JetBrains Mono for display and code (an IDE's own typeface, thematically
exact, used large and sparingly); Inter for body copy, kept quiet.

**Structure.** 10 sections. Eyebrows are code comments (`// the loop`).
Numbered steps appear only in the loop section, where the sequence is real and
the reader needs the order.

## Sections

1. `// hello` — hero: thesis + live agent session
2. `// verbs` — capability ticker (what agents do)
3. `// the loop` — the four-beat agent loop (understand → plan → act → verify)
4. `// the surface` — what's in the IDE
5. `// side by side` — interactive before/after diff, auto-run on scroll
6. `// your stack` — languages & tools, text-based (no logo slop)
7. `// on your terms` — policy-as-code terminal (trust & control)
8. `// in the field` — developer quotes, specific and un-hyped
9. `// pricing` — three plans, honest copy, git-tag "recommended" marker
10. `// start` — install command + footer

## Files

- `index.html` — semantic structure, all 10 sections
- `styles.css` — token-driven design system
- `script.js` — session engine, reveals, diff interaction, clipboard
