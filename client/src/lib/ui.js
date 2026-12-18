/** Button styles shared by every page, so all buttons look and behave the same. */
const base =
  "inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-md px-4 font-semibold whitespace-nowrap transition-[background-color,color,transform] duration-150 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:size-[18px]";

export const buttonStyles = {
  primary: `${base} bg-primary text-text hover:bg-[#c90812]`,
  quiet: `${base} bg-surface text-text hover:bg-[#2e3c54]`,
  ghost: `${base} text-muted hover:text-text`,
  danger: `${base} bg-transparent text-primary-text ring-1 ring-primary-text/40 hover:bg-primary-text/10`,
};

export const fieldStyles =
  "h-11 w-full rounded-md bg-background px-3 text-text ring-1 ring-text/15 placeholder:text-muted/70 focus:ring-2 focus:ring-text focus:outline-none aria-invalid:ring-primary-text";
