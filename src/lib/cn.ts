import { clsx, type ClassValue } from "clsx";

/** Join class names, skipping falsy values: cn("a", cond && "b"). */
export const cn = (...inputs: ClassValue[]): string => clsx(inputs);
