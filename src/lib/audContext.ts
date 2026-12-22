// The couple's stage and children for the screens (lib/aud.ts), so every
// screen asks the right questions in the right words without passing it down.
import { createContext, useContext } from "react";
import { DEFAULT_AUD, type Aud } from "./aud";

export const AudContext = createContext<Aud>(DEFAULT_AUD);
export const useAud = (): Aud => useContext(AudContext);
