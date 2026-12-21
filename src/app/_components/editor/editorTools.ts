import type { ChainedCommands, Editor } from "@tiptap/react";
import {
  faBold,
  faCode,
  faFileCode,
  faItalic,
  faListOl,
  faListUl,
  faMinus,
  faQuoteLeft,
  faRotateLeft,
  faRotateRight,
  faStrikethrough,
  faUnderline,
  type IconDefinition,
} from "@fortawesome/free-solid-svg-icons";

export type ToolDef = {
  label: string;
  icon?: IconDefinition;
  text?: string;
  run: (chain: ChainedCommands) => ChainedCommands;
  isActive?: (editor: Editor) => boolean;
  isDisabled?: (editor: Editor) => boolean;
};

export const FORMAT_GROUPS: ToolDef[][] = [
  [
    {
      label: "見出し2",
      text: "H2",
      run: (chain) => chain.toggleHeading({ level: 2 }),
      isActive: (editor) => editor.isActive("heading", { level: 2 }),
    },
    {
      label: "見出し3",
      text: "H3",
      run: (chain) => chain.toggleHeading({ level: 3 }),
      isActive: (editor) => editor.isActive("heading", { level: 3 }),
    },
  ],
  [
    {
      label: "太字",
      icon: faBold,
      run: (chain) => chain.toggleBold(),
      isActive: (editor) => editor.isActive("bold"),
    },
    {
      label: "斜体",
      icon: faItalic,
      run: (chain) => chain.toggleItalic(),
      isActive: (editor) => editor.isActive("italic"),
    },
    {
      label: "下線",
      icon: faUnderline,
      run: (chain) => chain.toggleUnderline(),
      isActive: (editor) => editor.isActive("underline"),
    },
    {
      label: "取り消し線",
      icon: faStrikethrough,
      run: (chain) => chain.toggleStrike(),
      isActive: (editor) => editor.isActive("strike"),
    },
    {
      label: "インラインコード",
      icon: faCode,
      run: (chain) => chain.toggleCode(),
      isActive: (editor) => editor.isActive("code"),
    },
  ],
  [
    {
      label: "箇条書き",
      icon: faListUl,
      run: (chain) => chain.toggleBulletList(),
      isActive: (editor) => editor.isActive("bulletList"),
    },
    {
      label: "番号付きリスト",
      icon: faListOl,
      run: (chain) => chain.toggleOrderedList(),
      isActive: (editor) => editor.isActive("orderedList"),
    },
    {
      label: "引用",
      icon: faQuoteLeft,
      run: (chain) => chain.toggleBlockquote(),
      isActive: (editor) => editor.isActive("blockquote"),
    },
    {
      label: "コードブロック",
      icon: faFileCode,
      run: (chain) => chain.toggleCodeBlock(),
      isActive: (editor) => editor.isActive("codeBlock"),
    },
    {
      label: "区切り線",
      icon: faMinus,
      run: (chain) => chain.setHorizontalRule(),
    },
  ],
];

export const HISTORY_GROUP: ToolDef[] = [
  {
    label: "元に戻す",
    icon: faRotateLeft,
    run: (chain) => chain.undo(),
    isDisabled: (editor) => !editor.can().undo(),
  },
  {
    label: "やり直す",
    icon: faRotateRight,
    run: (chain) => chain.redo(),
    isDisabled: (editor) => !editor.can().redo(),
  },
];

export const ALL_TOOLS = [...FORMAT_GROUPS.flat(), ...HISTORY_GROUP];
