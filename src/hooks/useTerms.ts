import { useModeStore } from "@/store/modeStore";
import { TERM_CONFIG, type TermConfig } from "@/constants/termConfig";

export function useTerms(): TermConfig {
  const { mode } = useModeStore();
  return TERM_CONFIG[mode];
}
