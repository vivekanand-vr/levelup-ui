import { useEffect, useState } from "react";
import { dayStr } from "@/core/progress";

/** Today's date (YYYY-MM-DD, local). It changes by itself at local midnight, so a page left open shows the new day. */
export function useToday(): string {
  const [day, setDay] = useState(() => dayStr(new Date()));
  useEffect(() => {
    const now = new Date();
    const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 1);
    const timer = setTimeout(() => setDay(dayStr(new Date())), midnight.getTime() - now.getTime());
    return () => clearTimeout(timer);
  }, [day]);
  return day;
}
