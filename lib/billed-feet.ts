/** A walk gate opening is not billed by the foot. The gate has its own price. */
export const SINGLE_GATE_OPENING_FT = 4;
/** A drive gate opening is not billed by the foot. */
export const DOUBLE_GATE_OPENING_FT = 8;

export function gateOpeningFeet(singleQty: number, doubleQty: number): number {
  const singles = Math.max(0, Number(singleQty) || 0) * SINGLE_GATE_OPENING_FT;
  const doubles = Math.max(0, Number(doubleQty) || 0) * DOUBLE_GATE_OPENING_FT;
  return singles + doubles;
}

/**
 * Scale one drawn line so gate openings are shared across the run.
 * The opening never exceeds the drawn length.
 */
export function billedFeetScale(drawnTotalFt: number, openingFt: number): number {
  const drawn = Math.max(0, Number(drawnTotalFt) || 0);
  if (drawn <= 0) return 1;
  const opening = Math.min(drawn, Math.max(0, Number(openingFt) || 0));
  return (drawn - opening) / drawn;
}
