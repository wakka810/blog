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
  size?: "sm" | "md";
  className?: string;
};

const SearchBox: React.FC<Props> = (props) => {
  const { value, onSearch, label, placeholder, size = "sm", className } = props;
  const [text, setText] = useState(value);
  const [syncedValue, setSyncedValue] = useState(value);
  const heightClass = size === "md" ? "h-8 text-xs" : "h-7 text-[12px]";

  if (syncedValue !== value) {
    setSyncedValue(value);
    setText(value);
  }

  return (
    <form
      role="search"
      className={cn("flex", className)}
      onSubmit={(e) => {
        e.preventDefault();
        onSearch(text.trim());
      }}
    >
      <div className="relative min-w-0 flex-1">
        <input
          type="search"
          aria-label={label}
          placeholder={placeholder}
          value={text}
          onChange={(e) => setText(e.target.value)}
          className={cn(
            controlClass(),
            heightClass,
            "[&::-webkit-search-cancel-button]:hidden",
            text && "pr-7",
          )}
        />
        {text && (
          <button
            type="button"
            aria-label="検索語を消す"
            className="absolute top-1/2 right-1.5 -translate-y-1/2 px-1 text-xs text-mute hover:text-ink"
            onClick={() => {
              setText("");
              if (value) onSearch("");
            }}
          >
            <FontAwesomeIcon icon={faXmark} />
          </button>
        )}
      </div>
      <button
        type="submit"
        aria-label="検索を実行"
        className={cn(
          "bevel-btn inline-flex shrink-0 items-center justify-center border-l-0 px-2.5 text-xs font-bold",
          size === "md" ? "h-8" : "h-7",
        )}
      >
        <FontAwesomeIcon icon={faMagnifyingGlass} className="text-[11px]" />
      </button>
    </form>
  );
};

export default SearchBox;
