import type { AccentKey } from "../../design/tokens";

export interface VisualProps<T = unknown> {
  visualData?: T;
  accentColor: AccentKey;
  audioDurationSec: number;
}
