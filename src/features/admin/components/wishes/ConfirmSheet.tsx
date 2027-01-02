import React from "react";
import { Button, Sheet } from "@/components/ui";

interface ConfirmSheetProps {
  open: boolean;
  title: string;
  text: string;
  action: string;
  loading: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export function ConfirmSheet(props: ConfirmSheetProps): React.ReactElement {
  const { open, title, text, action, loading, onConfirm, onClose } = props;
  return (
    <Sheet open={open} onClose={onClose} title={title}>
      <p className="mb-4 break-words text-[15px] text-muted">{text}</p>
      <div className="flex flex-col gap-2">
        <Button variant="danger" fullWidth loading={loading} onClick={onConfirm}>
          {action}
        </Button>
        <Button variant="ghost" fullWidth onClick={onClose} data-autofocus>
          Cancel
        </Button>
      </div>
    </Sheet>
  );
}
