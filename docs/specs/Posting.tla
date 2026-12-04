---- MODULE Posting ----
\* Models api/src/http/routes-write.ts (POST /api/post, POST /api/submit-review), posted.ts and
\* reviews-reconcile.ts against GitLab's drafts. Handlers are serialized (postQueue), so one runs at a
\* time; each GitLab call may fail before it took effect, or after (a timeout that still went through).
EXTENDS Naturals, FiniteSets

CONSTANTS Comments, K, MaxCrashes, ListFails, SeedOrphan   \* K: how many GitLab draft ids exist in all;
  \* ListFails: the listing that follows a failed create fails too, so the draft is not adopted;
  \* SeedOrphan: a draft for the first comment is on GitLab, recorded nowhere, before anything runs
VARIABLES local,    \* comment -> "none" | "draft" | "published"  (table `posted`)
          recId,    \* comment -> GitLab draft id the record holds
          GD, GP,   \* GitLab: pending drafts, published notes (ids)
          own,      \* id -> comment
          nextId, pc, cur, lastId, snap, crashes
vars == <<local, recId, GD, GP, own, nextId, pc, cur, lastId, snap, crashes>>
Ids == 1..K

Init == /\ local = [c \in Comments |-> "none"] /\ recId = [c \in Comments |-> 0]
        /\ GD = (IF SeedOrphan THEN {1} ELSE {}) /\ GP = {} /\ own = [i \in Ids |-> (CHOOSE c \in Comments : TRUE)]
        /\ nextId = (IF SeedOrphan THEN 2 ELSE 1) /\ pc = "idle" /\ cur = (CHOOSE c \in Comments : TRUE) /\ lastId = 0
        /\ snap = {} /\ crashes = 0

\* ---- POST /api/post ----
\* A draft already on GitLab for this comment, recorded for no other: createDraft() reuses it.
Reusable(c) == {i \in GD : own[i] = c /\ i \notin {recId[d] : d \in Comments}}
AddStart(c) == /\ pc = "idle" /\ local[c] = "none" /\ Reusable(c) = {} /\ nextId <= K
               /\ pc' = "addCall" /\ cur' = c
               /\ UNCHANGED <<local, recId, GD, GP, own, nextId, lastId, snap, crashes>>
AddReuse(c) == /\ pc = "idle" /\ local[c] = "none" /\ Reusable(c) # {}
               /\ \E i \in Reusable(c) : lastId' = i
               /\ pc' = "addRec" /\ cur' = c
               /\ UNCHANGED <<local, recId, GD, GP, own, nextId, snap, crashes>>
Created == /\ GD' = GD \cup {nextId} /\ own' = [own EXCEPT ![nextId] = cur] /\ nextId' = nextId + 1
AddOk == /\ pc = "addCall" /\ Created /\ lastId' = nextId /\ pc' = "addRec"
         /\ UNCHANGED <<local, recId, GP, cur, snap, crashes>>
AddFailNoEffect == /\ pc = "addCall" /\ pc' = "idle"                     \* 502, nothing created
                   /\ UNCHANGED <<local, recId, GD, GP, own, nextId, cur, lastId, snap, crashes>>
\* 502, GitLab kept the draft. With a working listing createDraft() adopts it: that is AddOk.
AddFailAfterEffect == /\ ListFails /\ pc = "addCall" /\ Created /\ pc' = "idle"
                      /\ UNCHANGED <<local, recId, GP, cur, lastId, snap, crashes>>
AddRecord == /\ pc = "addRec" /\ pc' = "idle"
             /\ local' = [local EXCEPT ![cur] = "draft"] /\ recId' = [recId EXCEPT ![cur] = lastId]
             /\ UNCHANGED <<GD, GP, own, nextId, cur, lastId, snap, crashes>>

\* ---- POST /api/submit-review ----
SubmitStart == /\ pc = "idle" /\ ({c \in Comments : local[c] = "draft"} # {} \/ GD # {})
               /\ pc' = "pub" /\ snap' = {c \in Comments : local[c] = "draft"}
               /\ UNCHANGED <<local, recId, GD, GP, own, nextId, cur, lastId, crashes>>
PubOk == /\ pc = "pub" /\ GP' = GP \cup GD /\ GD' = {} /\ pc' = "rec"
         /\ UNCHANGED <<local, recId, own, nextId, cur, lastId, snap, crashes>>
PubFailNoEffect == /\ pc = "pub" /\ pc' = "idle"
                   /\ UNCHANGED <<local, recId, GD, GP, own, nextId, cur, lastId, snap, crashes>>
PubFailAfterEffect == /\ pc = "pub" /\ GP' = GP \cup GD /\ GD' = {} /\ pc' = "idle"
                      /\ UNCHANGED <<local, recId, own, nextId, cur, lastId, snap, crashes>>
Record == /\ pc = "rec" /\ pc' = "idle"
          /\ local' = [c \in Comments |-> IF c \in snap THEN "published" ELSE local[c]]
          /\ UNCHANGED <<recId, GD, GP, own, nextId, cur, lastId, snap, crashes>>

\* ---- reconcilePosted() ----
Reconcile == /\ pc = "idle"
  /\ local' = [c \in Comments |-> IF local[c] = "draft" /\ recId[c] \notin GD
                 THEN (IF \E i \in GP : own[i] = c THEN "published" ELSE "none") ELSE local[c]]
  /\ UNCHANGED <<recId, GD, GP, own, nextId, pc, cur, lastId, snap, crashes>>

Crash == /\ crashes < MaxCrashes /\ pc # "idle" /\ pc' = "idle" /\ crashes' = crashes + 1
         /\ UNCHANGED <<local, recId, GD, GP, own, nextId, cur, lastId, snap>>

Next == \/ \E c \in Comments : AddStart(c) \/ AddReuse(c)
        \/ AddOk \/ AddFailNoEffect \/ AddFailAfterEffect \/ AddRecord
        \/ SubmitStart \/ PubOk \/ PubFailNoEffect \/ PubFailAfterEffect \/ Record
        \/ Reconcile \/ Crash
Spec == Init /\ [][Next]_vars

\* A comment is published at most once (that it is published at all is not checked).
NoDuplicatePublished == \A c \in Comments : Cardinality({i \in GP : own[i] = c}) <= 1
\* A comment has one draft on GitLab: what adopting a kept draft guarantees.
OneDraftPerComment == \A c \in Comments : Cardinality({i \in GD : own[i] = c}) <= 1
\* What the studio shows as posted is on GitLab.
PublishedIsReal == \A c \in Comments : local[c] = "published" => \E i \in GP : own[i] = c
====
