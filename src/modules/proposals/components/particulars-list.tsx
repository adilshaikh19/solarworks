import { Plus, Trash2 } from "lucide-react";
import { Card, FIELD, SMALL_BUTTON } from "./ui";

type Props = { title: string; mark: string; items: string[]; onChange: (items: string[]) => void };

export function ParticularsList({ title, mark, items, onChange }: Props) {
  return (
    <Card
      title={`${title} (${items.length})`}
      action={
        <button type="button" className={SMALL_BUTTON} onClick={() => onChange([...items, ""])}>
          <Plus className="h-3 w-3" /> Add Item
        </button>
      }
    >
      <div className="flex flex-col gap-2">
        {items.map((item, index) => (
          <div key={index} className="flex items-center gap-2">
            <span className="text-[11px] font-bold text-slate-500">{mark}</span>
            <input
              aria-label={title}
              value={item}
              onChange={(e) => onChange(items.map((v, i) => (i === index ? e.target.value : v)))}
              className={`${FIELD} flex-1 p-1.5 text-[11px]`}
            />
            <button type="button" aria-label="Remove item" onClick={() => onChange(items.filter((_, i) => i !== index))}>
              <Trash2 className="h-3.5 w-3.5 text-slate-400 hover:text-red-500" />
            </button>
          </div>
        ))}
      </div>
    </Card>
  );
}
