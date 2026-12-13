"use client";
import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faMagnifyingGlass, faXmark } from "@fortawesome/free-solid-svg-icons";
import { cn } from "cn";
import { controlClass } from "@/app/_components/ui/Field";

type Props = {
  value: string;
  onSearch: (value: string) => void;
  label: string;
  placeholder?: string;
  className?: string;
};

const SearchBox: React.FC<Props> = (props) => {
  const { value, onSearch, label, placeholder, className } = props;
  const [text, setText] = useState(value);
  const [syncedValue, setSyncedValue] = useState(value);

  if (syncedValue !== value) {
    setSyncedValue(value);
    setText(value);
  }

  return (
    <form
      role="search"
      className={cn("relative", className)}
      onSubmit={(e) => {
        e.preventDefault();
        onSearch(text.trim());
      }}
    >
      <FontAwesomeIcon
        icon={faMagnifyingGlass}
        className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm text-mute"
      />
      <input
        type="search"
        aria-label={label}
        placeholder={placeholder}
        value={text}
        onChange={(e) => setText(e.target.value)}
        className={cn(
          controlClass(),
          "h-10 pl-9 [&::-webkit-search-cancel-button]:hidden",
          text && "pr-9",
        )}
      />
      {text && (
        <button
          type="button"
          aria-label="検索語を消す"
          className="absolute top-1/2 right-2 -translate-y-1/2 rounded px-1.5 py-0.5 text-mute hover:text-ink"
          onClick={() => {
            setText("");
            if (value) onSearch("");
          }}
        >
          <FontAwesomeIcon icon={faXmark} />
        </button>
      )}
    </form>
  );
};

export default SearchBox;
