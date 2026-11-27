import { useEffect, useRef, type ReactNode } from 'react';
import { Button } from './Button';

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  id?: string;
  eyebrow?: string;
  title: string;
  description?: string;
  children?: ReactNode;
  closeLabel?: string;
}

export function Modal({
  open,
  onClose,
  id,
  eyebrow,
  title,
  description,
  children,
  closeLabel = 'Close',
}: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog ref={dialogRef} id={id} onClose={onClose}>
      {eyebrow ? <div className="eyebrow">{eyebrow}</div> : null}
      <h2 id="dt">{title}</h2>
      {description ? <p id="dd">{description}</p> : null}
      {children}
      <div className="modal-actions">
        <Button id="close" onClick={() => dialogRef.current?.close()}>
          {closeLabel}
        </Button>
      </div>
    </dialog>
  );
}
