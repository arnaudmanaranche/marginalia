# Formal specs

TLA+ models of the rules that are easy to get wrong under concurrency, checked with
[everystate](https://github.com/mattzcarey/everystate) (`brew install mattzcarey/tap/everystate`).
A spec models the code by hand: when the code's rules change, change the spec in the same commit.

```sh
cd docs/specs
everystate Queue.tla      # exit 0 = every property holds
everystate Posting.tla
```

| Spec | Models | Checks |
| --- | --- | --- |
| `Queue.tla` | `api/src/queue.ts`, `queue-plan.ts` | workers cap, one running task per project lane, a no-project task runs alone, every task ends across crashes and restarts |
| `Posting.tla` | `api/src/http/routes-write.ts`, `draft-create.ts`, `posted.ts`, `reviews-reconcile.ts` | a comment reaches the MR once, and what the studio shows as posted is on GitLab, when a GitLab call fails after it took effect |

Left out of `Queue.tla`: priority order and the `dedupe` join. Left out of `Posting.tla`: the summary
note of a submitted review, and approving.

## Known limits of the posting rule

`Posting.cfg` checks the case the code covers. Two constants switch on what it does not cover; each
brings back a comment published twice:

- `ListFails = TRUE`: GitLab kept a draft, the answer was lost, and the listing that would adopt it
  fails too.
- `MaxCrashes = 1`: the bot stops between GitLab creating a draft and the record of it.

In both, the draft stays on GitLab unrecorded and the next submit publishes it.
