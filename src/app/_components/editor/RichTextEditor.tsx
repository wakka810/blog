"use client";
import {
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import { EditorContent, useEditor, type Editor } from "@tiptap/react";
import Image from "@tiptap/extension-image";
import { Placeholder } from "@tiptap/extensions";
import StarterKit from "@tiptap/starter-kit";
import { cn } from "cn";
import EditorToolbar from "@/app/_components/editor/EditorToolbar";
import { htmlToText, sanitizePostHtml } from "@/app/_lib/html";

type Mode = "visual" | "html";

const MODES: { value: Mode; label: string }[] = [
  { value: "visual", label: "ビジュアル" },
  { value: "html", label: "HTML" },
];

const toHtml = (editor: Editor) => (editor.isEmpty ? "" : editor.getHTML());

type Props = {
  ref: React.Ref<{ focus: () => void }>;
  value: string;
  onChange: (html: string) => void;
  labelledBy: string;
  errorId?: string;
};

const RichTextEditor: React.FC<Props> = (props) => {
  const { ref, value, onChange, labelledBy, errorId } = props;
  const [mode, setMode] = useState<Mode>("visual");
  const textarea = useRef<HTMLTextAreaElement>(null);

  const editor = useEditor({
    // Next.js はクライアントコンポーネントもサーバで一度描画するため、初回描画ではエディタを作らない。
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
        link: {
          openOnClick: false,
          autolink: true,
          defaultProtocol: "https",
          HTMLAttributes: { target: "_blank", rel: "noopener noreferrer" },
        },
      }),
      Image,
      Placeholder.configure({ placeholder: "本文を入力" }),
    ],
    content: value,
    editorProps: {
      attributes: {
        class: "prose-post min-h-80 px-4 py-4",
        role: "textbox",
        "aria-multiline": "true",
        "aria-required": "true",
        "aria-labelledby": labelledBy,
        "aria-invalid": String(!!errorId),
        ...(errorId && { "aria-describedby": errorId }),
      },
    },
    onUpdate: ({ editor }) => onChange(toHtml(editor)),
  });

  // React Hook Form が最初のエラーに移動するとき、表示中の入力欄にフォーカスする。
  useImperativeHandle(
    ref,
    () => ({
      focus() {
        const input = mode === "html" ? textarea.current : editor?.view.dom;
        input?.focus({ preventScroll: true });
        input?.scrollIntoView({ block: "center" });
      },
    }),
    [editor, mode],
  );

  useEffect(() => {
    if (!editor) return;
    const dom = editor.view.dom;
    dom.setAttribute("aria-invalid", String(!!errorId));
    if (errorId) {
      dom.setAttribute("aria-describedby", errorId);
    } else {
      dom.removeAttribute("aria-describedby");
    }
  }, [editor, errorId]);

  useEffect(() => {
    if (editor && mode === "visual" && value !== toHtml(editor)) {
      editor.commands.setContent(value, { emitUpdate: false });
    }
  }, [editor, mode, value]);

  const switchMode = (next: Mode) => {
    if (next === mode) return;
    if (next === "visual" && editor) {
      editor.commands.setContent(sanitizePostHtml(value), {
        emitUpdate: false,
      });
      onChange(toHtml(editor));
    }
    setMode(next);
  };

  const charCount = useMemo(() => htmlToText(value).length, [value]);

  return (
    <div
      className={cn(
        "border bg-surface",
        errorId ? "border-danger" : "border-ink",
      )}
    >
      {mode === "visual" && editor && <EditorToolbar editor={editor} />}
      <EditorContent editor={editor} hidden={mode !== "visual"} />
      {mode === "html" && (
        <textarea
          ref={textarea}
          aria-labelledby={labelledBy}
          aria-invalid={!!errorId}
          aria-describedby={errorId}
          aria-required
          value={value}
          spellCheck={false}
          onChange={(e) => onChange(e.target.value)}
          className="block min-h-96 w-full resize-y bg-white px-4 py-4 font-mono text-sm leading-relaxed focus:outline-none"
        />
      )}
      <div className="flex items-center justify-between gap-3 border-t border-line px-3 py-1.5">
        <div role="group" aria-label="編集モード" className="flex gap-1">
          {MODES.map((item) => (
            <button
              key={item.value}
              type="button"
              aria-pressed={mode === item.value}
              onClick={() => switchMode(item.value)}
              className={cn(
                "px-2.5 py-1 text-xs",
                mode === item.value
                  ? "bg-ink font-medium text-white"
                  : "text-mute hover:text-ink",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
        <span className="font-mono text-xs text-mute">
          {charCount.toLocaleString()} 文字
        </span>
      </div>
    </div>
  );
};

export default RichTextEditor;
