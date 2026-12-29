import { useState } from 'react';
import { Segmented } from '../../src/components/ds/Segmented';

type Filter = 'all' | 'running' | 'failed';

export default function SegmentedFilter() {
  const [filter, setFilter] = useState<Filter>('all');
  return (
    <Segmented
      label="Show jobs"
      value={filter}
      onChange={setFilter}
      options={[
        { id: 'all', label: 'All' },
        { id: 'running', label: 'Running' },
        { id: 'failed', label: 'Failed' },
      ]}
    />
  );
}
