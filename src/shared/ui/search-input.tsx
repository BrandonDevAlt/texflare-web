import { Search } from 'lucide-react';
import { useEffect, useState } from 'react';

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  label: string;
  placeholder?: string;
}

/** Search box that writes to the URL after 250 ms without typing. */
export function SearchInput({
  value,
  onChange,
  label,
  placeholder,
}: SearchInputProps) {
  const [draft, setDraft] = useState(value);

  useEffect(() => {
    if (draft === value) {
      return;
    }
    const timer = setTimeout(() => onChange(draft), 250);
    return () => clearTimeout(timer);
  }, [draft, value, onChange]);

  return (
    <div className="relative w-full max-w-sm">
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
      />
      <input
        type="search"
        value={draft}
        aria-label={label}
        placeholder={placeholder ?? label}
        onChange={(event) => setDraft(event.target.value)}
        className="h-11 w-full rounded-[10px] border border-input bg-card pr-3 pl-9 text-sm placeholder:text-muted-foreground"
      />
    </div>
  );
}
