---
version: 1
slug: "ui-src-components-runpage-tsx"
primary_target: "ui/src/components/RunPage.tsx"
related_targets: []
---

# Run page (`#/run:<review id>:<run id>`)

Mode: Operate (read a past job's activity). Audience: a developer of the team opening one job from Home to see what the agent did and what went wrong. Task: follow the agent's reasoning in order, find failed calls, see what it cost versus the last run.

## Direction contract

THESIS: the page is a transcript of the agent's turns, not a table of calls; it refuses the log of identical rows and the stats dashboard.
OWN-WORLD: the studio as it is (flat, dense, high-contrast, DESIGN.md tokens): agent marker is the model initial in a sunken square, tool calls are the existing chip rows, findings are bordered callouts, failures use state-fail.
STORY: the reader follows each agent's words, sees under each message the tools it called with their input and result one click away, spots findings where they appeared, and knows at once whether this run cost more or less than the previous one.
FIRST VIEWPORT: header (title, one meta line, one delta line, Open the review button at right), the filter, then the first stage; bot-only stages folded to one line, the first agent stage open with its sticky title, its first message and calls.
FORM: transcript, third of the dealt structures (timeline+inspector, transcript, ledger), seed key 203973dd.
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance.
