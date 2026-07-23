import { z } from "zod";

export const searchQuerySchema = z.string().trim().min(1, "검색어를 입력해 주세요.").max(100, "검색어는 100자 이하여야 합니다.");

export function toPostgrestSearchTerm(query: string) {
  return query.replace(/[,()%]/g, " ").replace(/\s+/g, " ").trim();
}
