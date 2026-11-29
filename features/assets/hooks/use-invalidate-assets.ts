import { useQueryClient } from "@tanstack/react-query";

export const ASSETS_PAGE_KEY = ["assets-page"] as const;

// 资产/交易发生变化后调用，使资产页缓存失效并重新拉取
export function useInvalidateAssets() {
  const qc = useQueryClient();
  return () => qc.invalidateQueries({ queryKey: ASSETS_PAGE_KEY });
}
