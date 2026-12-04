# Formal specs

TLA+ models of the rules that are easy to get wrong under concurrency, checked with
[everystate](https://github.com/mattzcarey/everystate) (`brew install mattzcarey/tap/everystate`).
A spec models the code by hand: when the code's rules change, change the spec in the same commit.

```sh
cd docs/specs
everystate Queue.tla      # exit 0 = every property holds
everystate Posting.tla
everystate -config PostingOrphan.cfg Posting.tla
```

| Spec | Models | Checks |
| --- | --- | --- |
| `Queue.tla` | `api/src/queue.ts`, `queue-plan.ts` | workers cap, one running task per project lane, a no-project task runs alone, every task ends across crashes and restarts |
| `Posting.tla` | `api/src/http/routes-write.ts`, `draft-create.ts`, `posted.ts`, `reviews-reconcile.ts` | a comment is published at most once, and what the studio shows as posted is on GitLab, when a GitLab call fails after it took effect |

Left out of `Queue.tla`: priority order and the `dedupe` join. Left out of `Posting.tla`: the summary
note of a submitted review, and approving. It does not model what makes two drafts the same
comment (text, path, line, and the drafts recorded for another comment): a draft has an owner. That
matching is tested in `api/test/studio-write.test.mjs`.

`Posting.cfg` checks a comment is published at most once, from an empty GitLab. `PostingOrphan.cfg` starts
with a draft on GitLab that nothing recorded, and checks adding its comment adopts it, never making a
second draft (without a submit in between, which would publish the orphan: see below).

## Known limits of the posting rule

`Posting.cfg` checks the case the code covers. Two constants switch on what it does not cover; each
brings back a comment published twice:

- `ListFails = TRUE`: GitLab kept a draft, the answer was lost, and the listing that would adopt it
  fails too. (A listing that fails before the create call creates nothing and answers 502.)
- `MaxCrashes = 1`: the bot stops between GitLab creating a draft and the record of it.

In both, the draft stays on GitLab unrecorded and the next submit publishes it.
