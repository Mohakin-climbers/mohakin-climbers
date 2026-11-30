import { createContext } from "react";
import type { CmsContent } from "@/lib/cms";

export type CmsContextValue = {
  content: CmsContent | null;
  refresh: () => Promise<void>;
};

export const CmsContext = createContext<CmsContextValue | null>(null);
