"use client";
import { Fragment, useState } from "react";
import { useEditorState, type Editor } from "@tiptap/react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faImage,
  faLink,
  type IconDefinition,
} from "@fortawesome/free-solid-svg-icons";
import { cn } from "cn";
import {
  ALL_TOOLS,
  FORMAT_GROUPS,
  HISTORY_GROUP,
  type ToolDef,
} from "@/app/_components/editor/editorTools";
import { ImagePanel, LinkPanel } from "@/app/_components/editor/InsertPanels";

type ToolButtonProps = {
  label: string;
  icon?: IconDefinition;
  text?: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
};

const ToolButton: React.FC<ToolButtonProps> = (props) => {
  const { label, icon, text, active = false, disabled, onClick } = props;
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "inline-flex size-8 shrink-0 items-center justify-center rounded text-sm disabled:opacity-40",
        active
          ? "bg-ink text-paper"
          : "text-ink-soft hover:bg-wash hover:text-ink",
      )}
    >
      {icon ? (
        <FontAwesomeIcon icon={icon} />
      ) : (
        <span className="font-mono text-xs font-medium">{text}</span>
      )}
    </button>
  );
};

const Divider: React.FC = () => (
  <span className="mx-1 h-5 w-px shrink-0 bg-line" aria-hidden="true" />
);

type Props = {
  editor: Editor;
};

const EditorToolbar: React.FC<Props> = (props) => {
  const { editor } = props;
  const [panel, setPanel] = useState<"link" | "image" | null>(null);

  const state = useEditorState({
    editor,
    selector: ({ editor }) => ({
      active: ALL_TOOLS.map((tool) => tool.isActive?.(editor) ?? false),
      disabled: ALL_TOOLS.map((tool) => tool.isDisabled?.(editor) ?? false),
      inLink: editor.isActive("link"),
    }),
  });

  const renderTool = (tool: ToolDef) => {
    const index = ALL_TOOLS.indexOf(tool);
    return (
      <ToolButton
        key={tool.label}
        label={tool.label}
        icon={tool.icon}
        text={tool.text}
        active={state.active[index]}
        disabled={state.disabled[index]}
        onClick={() => tool.run(editor.chain().focus()).run()}
      />
    );
  };

  const togglePanel = (next: "link" | "image") =>
    setPanel(panel === next ? null : next);

  return (
    <div className="sticky top-0 z-10 rounded-t-md border-b border-line bg-surface">
      <div
        role="toolbar"
        aria-label="書式"
        className="flex flex-wrap items-center gap-0.5 px-2 py-1.5"
      >
        {FORMAT_GROUPS.map((group) => (
          <Fragment key={group[0].label}>
            {group.map(renderTool)}
            <Divider />
          </Fragment>
        ))}
        <ToolButton
          label="リンク"
          icon={faLink}
          active={state.inLink || panel === "link"}
          onClick={() => togglePanel("link")}
        />
        <ToolButton
          label="画像"
          icon={faImage}
          active={panel === "image"}
          onClick={() => togglePanel("image")}
        />
        <Divider />
        {HISTORY_GROUP.map(renderTool)}
      </div>
      {panel === "link" && (
        <LinkPanel editor={editor} onClose={() => setPanel(null)} />
      )}
      {panel === "image" && (
        <ImagePanel editor={editor} onClose={() => setPanel(null)} />
      )}
    </div>
  );
};

export default EditorToolbar;
