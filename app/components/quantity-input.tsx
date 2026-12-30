import { Minus, Plus } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { InputGroup, InputGroupButton, InputGroupInput } from "~/components/ui/input-group";

const MAX_QUANTITY = 9999;
const TYPING_PAUSE_MS = 300;

const toQuantity = (text: string) =>
  Math.min(MAX_QUANTITY, Math.max(0, Math.trunc(Number(text)) || 0));

/** A whole number with buttons for one less and one more. */
export function QuantityInput({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: number;
  onChange: (value: number) => void;
}) {
  const [text, setText] = useState(String(value));
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Follow the value when it changes elsewhere, e.g. "Clear plan" or Back.
  useEffect(() => setText(String(value)), [value]);
  useEffect(() => () => clearTimeout(timer.current), []);

  function update(next: string, delay: number) {
    setText(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => onChange(toQuantity(next)), delay);
  }

  const step = (by: number) => update(String(toQuantity(String(toQuantity(text) + by))), 0);

  return (
    <InputGroup className="shrink-0">
      <InputGroupButton
        aria-label={`One less ${label}`}
        onClick={() => step(-1)}
        disabled={toQuantity(text) <= 0}
      >
        <Minus aria-hidden />
      </InputGroupButton>
      <InputGroupInput
        id={id}
        name={id}
        variant="stepper"
        type="number"
        inputMode="numeric"
        min={0}
        max={MAX_QUANTITY}
        value={text}
        onFocus={(event) => event.currentTarget.select()}
        onChange={(event) => update(event.currentTarget.value, TYPING_PAUSE_MS)}
      />
      <InputGroupButton
        aria-label={`One more ${label}`}
        onClick={() => step(1)}
        disabled={toQuantity(text) >= MAX_QUANTITY}
      >
        <Plus aria-hidden />
      </InputGroupButton>
    </InputGroup>
  );
}
