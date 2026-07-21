import type { Product } from "./types";

function unique(items: string[]) {
  return [...new Set(items.map((item) => item.trim()).filter(Boolean))];
}

export function productPrice(product: Product) {
  const prices = product.offers
    .map((offer) => offer.price)
    .filter((price) => Number.isFinite(price) && price > 0);

  return prices.length ? Math.min(...prices) : 0;
}

export function fallbackTags({
  title,
  content,
  gallerySlug,
  galleryName,
}: {
  title?: string | null;
  content?: string | null;
  gallerySlug?: string | null;
  galleryName?: string | null;
}) {
  const text = `${title ?? ""} ${content ?? ""} ${gallerySlug ?? ""} ${
    galleryName ?? ""
  }`.toLowerCase();

  const tags: string[] = [];

  if (galleryName) tags.push(galleryName);
  if (gallerySlug) tags.push(gallerySlug);

  if (text.includes("bts") || text.includes("방탄")) tags.push("BTS");
  if (text.includes("포켓몬") || text.includes("pokemon")) tags.push("포켓몬");
  if (text.includes("산리오")) tags.push("산리오");
  if (text.includes("쿠로미")) tags.push("쿠로미");
  if (text.includes("시나모롤")) tags.push("시나모롤");
  if (text.includes("롤") || text.includes("리그")) tags.push("롤");
  if (text.includes("스텔라이브")) tags.push("스텔라이브");
  if (text.includes("원피스")) tags.push("원피스");
  if (text.includes("지브리")) tags.push("지브리");

  if (text.includes("피규어")) tags.push("피규어");
  if (text.includes("키링")) tags.push("키링");
  if (text.includes("포카") || text.includes("포토카드")) tags.push("포카");
  if (text.includes("바인더")) tags.push("바인더");
  if (text.includes("인형")) tags.push("인형");
  if (text.includes("아크릴")) tags.push("아크릴");
  if (text.includes("유니폼")) tags.push("유니폼");
  if (text.includes("오르골")) tags.push("오르골");

  return unique(tags).slice(0, 8);
}

export function keywordsForPost({
  title,
  content,
  gallerySlug,
  galleryName,
  tags = [],
}: {
  title?: string | null;
  content?: string | null;
  gallerySlug?: string | null;
  galleryName?: string | null;
  tags?: string[];
}) {
  const base = fallbackTags({
    title,
    content,
    gallerySlug,
    galleryName,
  });

  return unique([
    ...tags,
    ...base,
    title ?? "",
    galleryName ?? "",
    gallerySlug ?? "",
  ]).slice(0, 12);
}

/**
 * 실제 추천에는 쓰지 않는 것을 권장.
 * 기존 코드에서 아직 import 중일 수 있어서 빌드 호환용으로 남겨둠.
 */
export function fallbackRecommendedProducts(
  interests: string[] = [],
  count = 4
): Product[] {
  const keyword = interests[0] ?? "굿즈";

  const fallbackProducts: Product[] = [
    {
      id: "fallback-kuromi-keyring",
      title: "쿠로미 키링",
      normalizedTitle: "쿠로미 키링",
      brand: "산리오",
      category: "키링",
      description: "fallback display item",
      image: "/placeholder-goods.svg",
      isOfficialProduct: false,
      tags: ["산리오", "쿠로미", "키링"],
      gallerySlugs: ["sanrio"],
      bookmarkCount: 0,
      offers: [],
    },
    {
      id: "fallback-pokemon-binder",
      title: "포켓몬 카드 바인더",
      normalizedTitle: "포켓몬 카드 바인더",
      brand: "포켓몬",
      category: "바인더",
      description: "fallback display item",
      image: "/placeholder-goods.svg",
      isOfficialProduct: false,
      tags: ["포켓몬", "바인더"],
      gallerySlugs: ["pokemon"],
      bookmarkCount: 0,
      offers: [],
    },
    {
      id: "fallback-bts-photocard-binder",
      title: "BTS 포토카드 바인더",
      normalizedTitle: "bts 포토카드 바인더",
      brand: "BTS",
      category: "바인더",
      description: "fallback display item",
      image: "/placeholder-goods.svg",
      isOfficialProduct: false,
      tags: ["BTS", "포카", "바인더"],
      gallerySlugs: ["bts"],
      bookmarkCount: 0,
      offers: [],
    },
    {
      id: "fallback-ghibli-musicbox",
      title: "지브리 오르골",
      normalizedTitle: "지브리 오르골",
      brand: "지브리",
      category: "오르골",
      description: "fallback display item",
      image: "/placeholder-goods.svg",
      isOfficialProduct: false,
      tags: ["지브리", "오르골"],
      gallerySlugs: ["ghibli"],
      bookmarkCount: 0,
      offers: [],
    },
  ];

  return fallbackProducts
    .filter((product) => {
      if (!keyword) return true;

      const text = `${product.title} ${product.brand} ${
        product.category
      } ${product.tags.join(" ")}`.toLowerCase();

      return text.includes(keyword.toLowerCase()) || interests.length === 0;
    })
    .slice(0, count);
}