import { useCallback, useEffect, useState, type ReactNode } from "react";
import { CmsContext } from "@/context/cms-context";
import {
  createDefaultCmsContent,
  getPublicCmsContent,
  mergeCmsContent,
  type CmsContent,
} from "@/lib/cms";

export function CmsProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<CmsContent | null>(null);

  const refresh = useCallback(async () => {
    try {
      const saved = await getPublicCmsContent();
      setContent(mergeCmsContent(createDefaultCmsContent(), saved));
    } catch (error) {
      console.error("Unable to load published CMS content", error);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return <CmsContext.Provider value={{ content, refresh }}>{children}</CmsContext.Provider>;
}
