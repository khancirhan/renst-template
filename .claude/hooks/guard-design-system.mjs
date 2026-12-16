#!/usr/bin/env node
// Routes edits to the design system through an approval prompt. packages/ui and the tokens are shared by every
// screen, so a change made to suit one feature silently changes all of them (CLAUDE.md › Standing rules).

const PROTECTED = /(packages\/ui\/src\/(components|styles)\/|design\/tokens\/tokens\.json)/;

let raw = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (c) => {
    raw += c;
});
process.stdin.on('end', () => {
    let filePath = '';
    try {
        filePath = JSON.parse(raw)?.tool_input?.file_path ?? '';
    } catch {
        process.exit(0); // unparseable input is not a reason to block an edit
    }
    if (typeof filePath !== 'string' || !PROTECTED.test(filePath)) process.exit(0);

    process.stdout.write(
        JSON.stringify({
            hookSpecificOutput: {
                hookEventName: 'PreToolUse',
                permissionDecision: 'ask',
                permissionDecisionReason:
                    `${filePath} is design-system source shared by every screen. ` +
                    'Per CLAUDE.md › Standing rules, a @repo/ui component or token must not be restyled to make one ' +
                    "feature's screen match its design. Approve only if this edit is the point of the task.",
            },
        }),
    );
});
