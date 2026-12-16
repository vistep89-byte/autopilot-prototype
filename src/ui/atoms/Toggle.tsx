/**
 * The switch from the broker app's own settings (Sign in with Biometrics, Newsletters):
 * a slim track, green when on and light grey when off, with a dark grey knob and no shadow.
 * Drawn 38 × 22; an invisible frame keeps the tap target at 44 × 44.
 */
export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-[22px] w-[38px] shrink-0 rounded-full transition-colors duration-200 before:absolute before:-inset-x-[3px] before:-inset-y-[11px] before:content-[''] ${
        checked ? "bg-[#00b727]" : "bg-[#e9e9e9]"
      }`}
    >
      <span
        className={`absolute top-px size-5 rounded-full bg-[#505050] transition-[left] duration-200 ${checked ? "left-[17px]" : "left-px"}`}
      />
    </button>
  );
}
