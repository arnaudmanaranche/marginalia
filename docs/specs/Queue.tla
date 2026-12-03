---- MODULE Queue ----
\* Models api/src/queue.ts + queue-plan.ts: lanes per project, a worker cap, and a restart that
\* re-queues (once) or fails a task the stopped process left running.
EXTENDS Naturals, FiniteSets

CONSTANTS Tasks, Projects, NoProject, Workers, MaxAttempts, MaxCrashes
VARIABLES status, proj, attempt, alive, crashes
vars == <<status, proj, attempt, alive, crashes>>

R == {t \in Tasks : status[t] = "running"}

Init == /\ status  = [t \in Tasks |-> "new"]
        /\ proj    = [t \in Tasks |-> NoProject]
        /\ attempt = [t \in Tasks |-> 0]
        /\ alive   = TRUE
        /\ crashes = 0

Enqueue(t, p) ==
  /\ alive /\ status[t] = "new"
  /\ status'  = [status  EXCEPT ![t] = "queued"]
  /\ proj'    = [proj    EXCEPT ![t] = p]
  /\ attempt' = [attempt EXCEPT ![t] = 1]
  /\ UNCHANGED <<alive, crashes>>

\* nextTask(): workers free, no running null-project task, own lane free (null project: nothing runs).
CanStart(t) ==
  /\ Cardinality(R) < Workers
  /\ \A r \in R : proj[r] # NoProject /\ proj[r] # proj[t]
  /\ proj[t] = NoProject => R = {}

Start(t) ==
  /\ alive /\ status[t] = "queued" /\ CanStart(t)
  /\ status' = [status EXCEPT ![t] = "running"]
  /\ UNCHANGED <<proj, attempt, alive, crashes>>

Finish(t, ok) ==
  /\ alive /\ status[t] = "running"
  /\ status' = [status EXCEPT ![t] = IF ok THEN "done" ELSE "failed"]
  /\ UNCHANGED <<proj, attempt, alive, crashes>>

Crash == /\ alive /\ crashes < MaxCrashes
         /\ alive' = FALSE /\ crashes' = crashes + 1
         /\ UNCHANGED <<status, proj, attempt>>

\* start(): afterRestart() on every task left running.
Restart ==
  /\ ~alive /\ alive' = TRUE
  /\ status'  = [t \in Tasks |-> IF status[t] = "running"
                                  THEN (IF attempt[t] < MaxAttempts THEN "queued" ELSE "failed")
                                  ELSE status[t]]
  /\ attempt' = [t \in Tasks |-> IF status[t] = "running" /\ attempt[t] < MaxAttempts
                                  THEN attempt[t] + 1 ELSE attempt[t]]
  /\ UNCHANGED <<proj, crashes>>

Next == \/ \E t \in Tasks, p \in Projects \cup {NoProject} : Enqueue(t, p)
        \/ \E t \in Tasks : Start(t) \/ Finish(t, TRUE) \/ Finish(t, FALSE)
        \/ Crash \/ Restart

Spec == Init /\ [][Next]_vars
        /\ WF_vars(Restart)
        /\ \A t \in Tasks : WF_vars(Start(t)) /\ WF_vars(Finish(t, TRUE))

TypeOK == /\ status \in [Tasks -> {"new","queued","running","done","failed"}]
          /\ attempt \in [Tasks -> 0..MaxAttempts]
WorkerBound  == Cardinality(R) <= Workers
LaneExclusive == \A a, b \in R : a # b => proj[a] # proj[b]
NullAlone    == \A t \in R : proj[t] = NoProject => R = {t}

\* Every enqueued task ends, even across crashes.
Terminates == \A t \in Tasks : (status[t] = "queued") ~> (status[t] \in {"done","failed"})
====
