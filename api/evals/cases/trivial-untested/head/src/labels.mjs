// Labels the studio shows next to a run.
export const RUNNING_LABEL = 'In progress';
export const label = (run) => (run.done ? 'Done' : RUNNING_LABEL);
