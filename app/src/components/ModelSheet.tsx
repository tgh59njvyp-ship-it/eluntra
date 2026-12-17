import { Icon } from "./icons";
import { ModelPicker } from "./ModelPicker";

interface Props {
  open: boolean;
  onClose: () => void;
  toast: (msg: string) => void;
}

export function ModelSheet({ open, onClose, toast }: Props) {
  return (
    <>
      <div className={`sheet-back${open ? " on" : ""}`} onClick={onClose} />
      <section className={`sheet${open ? " on" : ""}`} aria-hidden={!open}>
        <div className="sheet-head">
          <h2>モデルを選ぶ</h2>
          <button type="button" className="iconbtn" onClick={onClose} aria-label="閉じる">
            <Icon name="x" />
          </button>
        </div>
        <div className="sheet-body">
          <ModelPicker active={open} toast={toast} onChoose={onClose} />
        </div>
      </section>
    </>
  );
}
