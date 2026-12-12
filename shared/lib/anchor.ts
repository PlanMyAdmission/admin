const GAP = 6;

function declaredWidth(panel: HTMLElement): number | null {
  const width = Number.parseFloat(getComputedStyle(panel).width);
  return Number.isFinite(width) ? width : null;
}

export function anchorBelow(panel: HTMLElement, trigger: HTMLElement | null) {
  const rect = trigger?.getBoundingClientRect();
  if (!rect) return;
  const width = declaredWidth(panel);
  const fromTrigger = window.innerWidth - rect.right;
  const overflows =
    width !== null && fromTrigger + width > window.innerWidth - GAP;
  const right = overflows ? (window.innerWidth - width) / 2 : fromTrigger;
  panel.style.top = `${rect.bottom + GAP}px`;
  panel.style.right = `${Math.max(GAP, right)}px`;
}

export function anchorAbove(panel: HTMLElement, trigger: HTMLElement | null) {
  const rect = trigger?.getBoundingClientRect();
  if (!rect) return;
  panel.style.bottom = `${window.innerHeight - rect.top + GAP}px`;
  panel.style.left = `${Math.max(GAP, rect.left)}px`;
}
