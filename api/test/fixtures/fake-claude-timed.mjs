#!/usr/bin/env node
// A stand-in for `claude -p` that takes its time, for the chapters-in-parallel test: the map splits
// the change into one chapter per changed file, and each chapter's review answers after
// FAKE_CHAPTER_MS at most with one finding named after its chapter. Each chapter answers 50 ms sooner
// than the one before, so they finish in the reverse of their order.
const args = process.argv.slice(2);
const prompt = args[args.indexOf('-p') + 1] ?? '';
const say = (event) => process.stdout.write(`${JSON.stringify(event)}\n`);
const answer = (value) => say({ type: 'result', result: `Done.\n\`\`\`json\n${JSON.stringify(value)}\n\`\`\``, session_id: 'sess-1', total_cost_usd: 0.01, num_turns: 1, usage: { output_tokens: 10 } });
const count = Number(process.env.FAKE_CHAPTERS);

if (prompt.includes('Your stage: map the change')) {
  answer({
    overview: { before: 'Six parts did nothing.', after: 'Six parts each do one thing.' },
    risk: { level: 'low', rationale: 'Contained.', factors: [], axes: ['verification', 'alignment', 'impact', 'rollback', 'detection'].map((axis) => ({ axis, level: 'low', note: 'Fine.' })), mitigations: [] },
    chapters: Array.from({ length: count }, (_, i) => ({ title: `Part ${i + 1}`, summary: `Adds part ${i + 1}.`, files: [`src/part-${i + 1}.mjs`], check: 'It works.' })),
  });
} else {
  const n = Number(prompt.match(/Your stage: review chapter (\d+) of/)?.[1]);
  await new Promise((resolve) => setTimeout(resolve, Number(process.env.FAKE_CHAPTER_MS) - (n - 1) * 50));
  answer({ findings: [{ id: `part-${n}`, severity: 'suggestion', title: `Part ${n} has no test`, path: `src/part-${n}.mjs`, line: 1, body: 'No test.', comment: 'A test would help.' }], verified: 'Read it.' });
}
