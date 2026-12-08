// Labels the studio shows next to a run.
export const RUNNING_LABEL = 'Running';
export const WAITING_LABEL = 'Waiting';
export const label = (run) => (run.done ? 'Done' : RUNNING_LABEL);
export const waitingLabel = () => WAITING_LABEL;
