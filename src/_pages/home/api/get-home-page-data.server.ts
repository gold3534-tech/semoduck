import "server-only";

import { formatDateTime } from "@/shared/lib/format";
import { productFromDbRow, productSelect, type Product } from "@/entities/product";
import { createDataSupabaseClient } from "@/shared/api/supabase/data.server";
import { createServerSupabaseClient } from "@/shared/api/supabase/server";
import type { HomeInterestItem } from "@/widgets/home-interest-feed";
import type { Post } from "@/entities/post";
import type { Gallery } from "@/types/domain";
const HOME_CACHE_SECONDS = 3600;

type MarketPreview = {
  id: string;
  title: string;
  description?: string | null;
  trade_type: string;
  price: number;
  image_url: string | null;
  galleries?: { name?: string | null; slug?: string | null } | null;
};

const directInterestSlugs: Record<string, string[]> = {
  bts: ["bts"],
  방탄소년단: ["bts"],
  포켓몬: ["pokemon"],
  pokemon: ["pokemon"],
  스텔라이브: ["stellive"],
  버튜버: ["stellive"],
  롤: ["lol"],
  리그오브레전드: ["lol"],
  산리오: ["sanrio"],
  쿠로미: ["sanrio"],
  원피스: ["onepiece"],
  지브리: ["ghibli"],
  스튜디오지브리: ["ghibli"],
};

const ignoredRecommendationInterests = new Set(["굿즈", "덕", "돌"]);

const defaultInterests = [
  "BTS",
  "포켓몬",
  "산리오",
  "쿠로미",
  "스텔라이브",
  "롤",
  "지브리",
  "원피스",
];

const interestAliasMap: Record<string, string[]> = {
  bts: ["bts", "방탄소년단"],
  방탄소년단: ["bts", "방탄소년단"],
  포켓몬: ["포켓몬", "pokemon"],
  pokemon: ["포켓몬", "pokemon"],
  스텔라이브: ["스텔라이브", "버튜버", "stellive"],
  버튜버: ["버튜버", "스텔라이브", "stellive"],
  지브리: ["지브리", "스튜디오지브리", "ghibli"],
  스튜디오지브리: ["지브리", "스튜디오지브리", "ghibli"],
  롤: ["롤", "리그오브레전드", "lol"],
  리그오브레전드: ["롤", "리그오브레전드", "lol"],
  산리오: ["산리오", "sanrio"],
  쿠로미: ["쿠로미", "산리오", "sanrio"],
  원피스: ["원피스", "onepiece"],
};

function normalizeTag(value?: string | null) {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/^#/g, "")
    .replace(/갤러리$/g, "");
}

function buildInterestTags(interests: string[]) {
  const result = new Set<string>();

  for (const interest of interests) {
    if (ignoredRecommendationInterests.has(interest)) continue;

    const normalized = normalizeTag(interest);
    if (!normalized) continue;

    result.add(normalized);

    for (const alias of interestAliasMap[normalized] ?? []) {
      result.add(normalizeTag(alias));
    }
  }

  return result;
}

function buildDirectSlugs(interests: string[]) {
  const result = new Set<string>();

  for (const interest of interests) {
    const normalized = normalizeTag(interest);

    for (const slug of directInterestSlugs[normalized] ?? []) {
      result.add(slug);
    }
  }

  return result;
}

function scoreByStrictTags(
  itemTags: Array<string | null | undefined>,
  interests: string[],
  directSlugs = new Set<string>()
) {
  const interestTags = buildInterestTags(interests);
  const normalizedItemTags = itemTags.map(normalizeTag).filter(Boolean);

  if (!interestTags.size && !directSlugs.size) {
    return 0;
  }

  let score = 0;

  for (const tag of normalizedItemTags) {
    if (interestTags.has(tag)) {
      score += 20;
    }

    if (directSlugs.has(tag)) {
      score += 40;
    }
  }

  return score;
}

function productPrice(product: Product) {
  const prices = product.offers
    .map((offer) => offer.price)
    .filter((price) => Number.isFinite(price) && price > 0);

  return prices.length ? Math.min(...prices) : 0;
}

function officialRank(product: Product) {
  return Number(
    product.isOfficialProduct || product.offers.some((offer) => offer.isOfficial)
  );
}

function shuffle<T>(items: T[]) {
  return [...items].sort(() => Math.random() - 0.5);
}

function interestItemKey(item: HomeInterestItem) {
  return item.kind === "official"
    ? `official-${item.product.id}`
    : `market-${item.market.id}`;
}

function uniqueInterestItems(items: HomeInterestItem[]) {
  const seen = new Set<string>();

  return items.filter((item) => {
    const key = interestItemKey(item);

    if (seen.has(key)) {
      return false;
    }

    seen.add(key);
    return true;
  });
}

function officialProductTags(product: Product) {
  return [
    ...product.tags,
    ...product.gallerySlugs,
    product.category,
    product.brand,
  ].filter(Boolean);
}

function marketItemTags(market: MarketPreview) {
  return [
    market.galleries?.name,
    market.galleries?.slug,
  ].filter(Boolean);
}

let homeBaseCache:
  | {
      expiresAt: number;
      data: Awaited<ReturnType<typeof getHomeBaseDataUncached>>;
    }
  | undefined;

async function getHomeBaseDataUncached() {
  const supabase = createDataSupabaseClient();

  const [productsResult, galleriesResult, postsResult, marketResult] =
    await Promise.all([
      supabase
        .from("products")
        .select(productSelect)
        .order("is_official_product", { ascending: false })
        .order("created_at", { ascending: false })
        .limit(160),

      supabase
        .from("galleries")
        .select(
          "id,name,slug,description,category,thumbnail_url,follower_count,post_count"
        )
        .order("follower_count", { ascending: false })
        .limit(30),

      supabase
        .from("posts")
        .select(
          "id,title,content,post_type,like_count,comment_count,bookmark_count,created_at,galleries(slug),profiles(nickname)"
        )
        .eq("is_deleted", false)
        .order("like_count", { ascending: false })
        .limit(6),

      supabase
        .from("market_items")
        .select(
          "id,title,description,trade_type,price,image_url,galleries(name,slug)"
        )
        .in("status", ["active", "reserved"])
        .neq("trade_type", "transfer")
        .order("created_at", { ascending: false })
        .limit(60),
    ]);

  return {
    productsResult,
    galleriesResult,
    postsResult,
    marketResult,
  };
}

async function getHomeBaseData() {
  const now = Date.now();

  if (homeBaseCache && homeBaseCache.expiresAt > now) {
    return homeBaseCache.data;
  }

  const data = await getHomeBaseDataUncached();

  homeBaseCache = {
    data,
    expiresAt: now + HOME_CACHE_SECONDS * 1000,
  };

  return data;
}

export async function getHomePageData() {
  const supabase = createDataSupabaseClient();
  const authClient = await createServerSupabaseClient();

  const { data: auth } = (await authClient?.auth.getUser()) ?? {
    data: { user: null },
  };

  const { data: interestRows } = auth.user
    ? await supabase
        .from("user_interests")
        .select("interests(name)")
        .eq("user_id", auth.user.id)
    : { data: [] };

  const userInterests = (interestRows ?? [])
    .map((row: any) => {
      const interest = Array.isArray(row.interests)
        ? row.interests[0]
        : row.interests;

      return interest?.name as string | undefined;
    })
    .filter(Boolean) as string[];

  const interests = userInterests.length
    ? userInterests
    : shuffle(defaultInterests).slice(0, 3);

  const directSlugs = buildDirectSlugs(interests);

  const { productsResult, galleriesResult, postsResult, marketResult } =
    await getHomeBaseData();

  const rawProducts = (productsResult.data ?? []).map(productFromDbRow);

  const rawGalleries: Gallery[] = (galleriesResult.data ?? []).map(
    (gallery) => ({
      id: gallery.id,
      name: gallery.name,
      slug: gallery.slug,
      description: gallery.description,
      category: gallery.category,
      thumbnail: gallery.thumbnail_url ?? "/semoduck-icon.png",
      followerCount: gallery.follower_count ?? 0,
      postCount: gallery.post_count ?? 0,
      tags: [gallery.category, gallery.slug, gallery.name].filter(Boolean),
    })
  );

  const officialProductPool = rawProducts.filter(
    (product) =>
      !product.id.startsWith("fallback-") &&
      !product.id.startsWith("naver-") &&
      Boolean(product.image) &&
      product.image !== "/placeholder-goods.svg"
  );

  const scoredProductPool = officialProductPool
    .map((product) => ({
      product,
      score:
        scoreByStrictTags(
          officialProductTags(product),
          interests,
          directSlugs
        ) + officialRank(product) * 2,
    }))
    .filter((item) => item.score > 0);

  const products = scoredProductPool
    .sort(
      (a, b) =>
        b.score - a.score ||
        officialRank(b.product) - officialRank(a.product) ||
        b.product.bookmarkCount - a.product.bookmarkCount ||
        productPrice(a.product) - productPrice(b.product)
    )
    .slice(0, 12)
    .map((item) => item.product);

  const recommendedGalleries = rawGalleries
    .map((gallery) => ({
      gallery,
      score: scoreByStrictTags(
        [
          gallery.name,
          gallery.category,
          gallery.slug,
          ...gallery.tags,
        ],
        interests,
        directSlugs
      ),
    }))
    .filter((item) => item.score > 0)
    .sort(
      (a, b) =>
        b.score - a.score || b.gallery.followerCount - a.gallery.followerCount
    )
    .slice(0, 8)
    .map((item) => item.gallery);

  const galleries = [
    ...recommendedGalleries,
    ...rawGalleries.filter(
      (gallery) => !recommendedGalleries.some((item) => item.id === gallery.id)
    ),
  ].slice(0, 8);

  const posts: Post[] = (postsResult.data ?? []).map((post) => {
    const profile = Array.isArray(post.profiles)
      ? post.profiles[0]
      : post.profiles;

    const gallery = Array.isArray(post.galleries)
      ? post.galleries[0]
      : post.galleries;

    return {
      id: post.id,
      gallerySlug: gallery?.slug ?? "",
      title: post.title,
      author: profile?.nickname ?? "회원",
      type: post.post_type,
      content: post.content,
      tags: [],
      likeCount: post.like_count ?? 0,
      commentCount: post.comment_count ?? 0,
      bookmarkCount: post.bookmark_count ?? 0,
      createdAt: formatDateTime(post.created_at),
      image: "/semoduck-icon.png",
    };
  });

  const rawMarketItems: MarketPreview[] = (marketResult.data ?? []).map(
    (item) => ({
      ...item,
      galleries: Array.isArray(item.galleries)
        ? item.galleries[0]
        : item.galleries,
    })
  );

  const scoredMarketItems = rawMarketItems
    .map((market) => ({
      market,
      score:
        scoreByStrictTags(
          marketItemTags(market),
          interests,
          directSlugs
        ) + Number(Boolean(market.image_url)) * 2,
    }))
    .filter((item) => item.score > 0);

  const recommendedMarketItems = scoredMarketItems
    .sort(
      (a, b) =>
        b.score - a.score ||
        Number(Boolean(b.market.image_url)) -
          Number(Boolean(a.market.image_url)) ||
        (b.market.price ?? 0) - (a.market.price ?? 0)
    )
    .slice(0, 12)
    .map((item) => item.market);

  const homePreviewMarketItems = rawMarketItems.slice(0, 3);

  const officialInterestItems: HomeInterestItem[] = products
    .slice(0, 5)
    .map((product) => ({
      kind: "official" as const,
      product,
    }));

  const marketInterestItems: HomeInterestItem[] = recommendedMarketItems
    .slice(0, 5)
    .map((market) => ({
      kind: "market" as const,
      market,
    }));

  const interestItems = uniqueInterestItems(
    shuffle([...officialInterestItems, ...marketInterestItems])
  ).slice(0, 9);

  return {
    products,
    galleries,
    posts,
    marketItems: homePreviewMarketItems,
    interestItems,
    interests,
    isPersonalized: userInterests.length > 0,
  };
}

export type HomePageData = Awaited<ReturnType<typeof getHomePageData>>;
