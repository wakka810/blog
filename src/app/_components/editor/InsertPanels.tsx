"use client";
import { useState } from "react";
import type { Editor } from "@tiptap/react";
import { cn } from "cn";
import Button from "@/app/_components/ui/Button";
import { controlClass } from "@/app/_components/ui/Field";
import { isImageLocation } from "@/app/_lib/url";

const LINK_PATTERN = /^(?:https?:\/\/|mailto:|\/(?!\/)|#)/i;

type InsertPanelProps = {
  editor: Editor;
  onClose: () => void;
};

const submitOnEnter =
  (apply: () => void) => (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.nativeEvent.isComposing) {
      e.preventDefault();
      apply();
    }
  };

const panelClass =
  "flex flex-wrap items-end gap-2 border-t border-line bg-wash px-3 py-2.5";
const panelLabelClass = "flex-1 text-xs text-mute";
const panelInputClass = cn(controlClass(), "mt-1 h-9 text-sm");

export const LinkPanel: React.FC<InsertPanelProps> = (props) => {
  const { editor, onClose } = props;
  const currentHref: string = editor.getAttributes("link").href ?? "";
  const [href, setHref] = useState(currentHref);
  const [error, setError] = useState("");

  const apply = () => {
    const url = href.trim();
    if (!LINK_PATTERN.test(url)) {
      setError("http(s):// か / で始まるURLを入力してください");
      return;
    }
    const chain = editor.chain().focus().extendMarkRange("link");
    if (editor.state.selection.empty && !currentHref) {
      chain
        .insertContent({
          type: "text",
          text: url,
          marks: [{ type: "link", attrs: { href: url } }],
        })
        .run();
    } else {
      chain.setLink({ href: url }).run();
    }
    onClose();
  };

  return (
    <div className={panelClass}>
      <label className={cn(panelLabelClass, "min-w-48")}>
        リンク先のURL
        <input
          autoFocus
          inputMode="url"
          value={href}
          placeholder="https://"
          aria-invalid={error !== ""}
          onChange={(e) => {
            setHref(e.target.value);
            setError("");
          }}
          onKeyDown={submitOnEnter(apply)}
          className={panelInputClass}
        />
      </label>
      <Button size="sm" variant="primary" onClick={apply}>
        適用
      </Button>
      {currentHref && (
        <Button
          size="sm"
          onClick={() => {
            editor.chain().focus().extendMarkRange("link").unsetLink().run();
            onClose();
          }}
        >
          リンクを解除
        </Button>
      )}
      <Button size="sm" variant="ghost" onClick={onClose}>
        閉じる
      </Button>
      {error && (
        <p role="alert" className="w-full text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
};

export const ImagePanel: React.FC<InsertPanelProps> = (props) => {
  const { editor, onClose } = props;
  const [src, setSrc] = useState("");
  const [alt, setAlt] = useState("");
  const [error, setError] = useState("");

  const apply = () => {
    const url = src.trim();
    if (!isImageLocation(url)) {
      setError("http(s):// か / で始まる画像のURLを入力してください");
      return;
    }
    editor.chain().focus().setImage({ src: url, alt: alt.trim() }).run();
    onClose();
  };

  return (
    <div className={panelClass}>
      <label className={cn(panelLabelClass, "min-w-48")}>
        画像のURL
        <input
          autoFocus
          inputMode="url"
          value={src}
          placeholder="https://"
          aria-invalid={error !== ""}
          onChange={(e) => {
            setSrc(e.target.value);
            setError("");
          }}
          onKeyDown={submitOnEnter(apply)}
          className={panelInputClass}
        />
      </label>
      <label className={cn(panelLabelClass, "min-w-36")}>
        代替テキスト
        <input
          value={alt}
          placeholder="画像の説明"
          onChange={(e) => setAlt(e.target.value)}
          onKeyDown={submitOnEnter(apply)}
          className={panelInputClass}
        />
      </label>
      <Button size="sm" variant="primary" onClick={apply}>
        挿入
      </Button>
      <Button size="sm" variant="ghost" onClick={onClose}>
        閉じる
      </Button>
      {error && (
        <p role="alert" className="w-full text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
};
