import { useContext } from "react";
import { CmsContext } from "@/context/cms-context";

export function useCms() {
  const value = useContext(CmsContext);
  if (!value) throw new Error("useCms must be used within CmsProvider");
  return value;
}
