"use client";
import Button from "@/app/_components/ui/Button";

type Props = {
  onRestore: () => void;
  onDiscard: () => void;
};

const DraftBanner: React.FC<Props> = (props) => {
  const { onRestore, onDiscard } = props;
  return (
    <div
      role="status"
      className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-md border border-warn/40 bg-warn-wash px-4 py-3 text-sm text-warn"
    >
      <p>このブラウザに下書きがあります。復元しますか？</p>
      <div className="flex gap-2">
        <Button size="sm" onClick={onRestore}>
          下書きを復元
        </Button>
        <Button size="sm" variant="ghost" onClick={onDiscard}>
          破棄
        </Button>
      </div>
    </div>
  );
};

export default DraftBanner;
