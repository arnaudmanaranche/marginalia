import { Pencil, Send, Trash2 } from 'lucide-react';
import { Button } from '../../src/components/ui/Button';
import { Spinner } from '../../src/components/ds/Spinner';

export default function ButtonIcons() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <Button variant="primary"><Send className="size-4" />Add to review</Button>
      <Button size="sm"><Pencil className="size-3.5" />Edit</Button>
      <Button size="sm" variant="danger"><Trash2 className="size-3.5" />Delete</Button>
      <Button disabled><Spinner />Sending</Button>
    </div>
  );
}
