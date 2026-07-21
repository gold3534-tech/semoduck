import "server-only";

import { notFound, redirect } from "next/navigation";
import { summarizeGallery } from "@/lib/ai";
import { searchNaverShopping, type NormalizedExternalOffer } from "@/lib/external/naver-shopping";
import { officialSourceForGallery } from "@/lib/official-sources";
import { productFromDbRow, productSelect, type Product } from "@/entities/product";
import { createDataSupabaseClient } from "@/shared/api/supabase/data.server";
import { createServerSupabaseClient } from "@/shared/api/supabase/server";
const galleryGoodsTerms: Record<string, string[]> = {
  lol: ["롤", "리그오브레전드", "리그 오브 레전드", "League of Legends", "라이엇"],
  "eternal-return": ["이터널리턴", "이터널 리턴", "Eternal Return", "이리"],
  sanrio: ["산리오", "쿠로미", "시나모롤", "헬로키티", "마이멜로디"],
  pokemon: ["포켓몬", "Pokemon", "피카츄"],
  onepiece: ["원피스", "One Piece", "루피"],
  stellive: ["스텔라이브", "Stellive", "Fanding"],
  "webtoon-goods": ["웹툰", "웹툰프렌즈", "WEBTOON FRIENDS"],
  bts: ["BTS", "방탄소년단"],
  ghibli: ["지브리", "스튜디오 지브리", "도토리숲", "토토로", "키키", "하울"]
};

function termsForGallery(gallery: { slug: string; name: string }) {
  return [...new Set([...(galleryGoodsTerms[gallery.slug] ?? []), gallery.name])].filter(Boolean);
}

function scoreProductForTerms(product: Product, terms: string[]) {
  const compactText = `${product.title} ${product.normalizedTitle} ${product.brand} ${product.category} ${product.description} ${product.tags.join(" ")}`
    .toLowerCase()
    .replace(/\s+/g, "");
  return terms.reduce((score, term) => {
    const compactTerm = term.toLowerCase().replace(/\s+/g, "");
    return score + (compactTerm && compactText.includes(compactTerm) ? 1 : 0);
  }, 0);
}

function productFromExternal(item: NormalizedExternalOffer, gallery: { slug: string; name: string; category: string }): Product {
  return {
    id: `naver-${item.id}`,
    title: item.title,
    normalizedTitle: item.title.toLowerCase(),
    brand: item.brand ?? item.mallName,
    category: item.category ?? gallery.category,
    description: `${gallery.name} 관련 외부 판매 링크`,
    image: item.image ?? "/placeholder-goods.svg",
    isOfficialProduct: item.isOfficial,
    tags: [gallery.name, gallery.category, item.category].filter(Boolean) as string[],
    gallerySlugs: [gallery.slug],
    bookmarkCount: 0,
    offers: [
      {
        id: item.id,
        source: item.source,
        mallName: item.mallName,
        price: item.price,
        shippingFee: item.shippingFee,
        condition: item.condition,
        isOfficial: item.isOfficial,
        isUsed: item.isUsed,
        url: item.url
      }
    ]
  };
}

export async function getGalleryDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const normalizedSlug = decodeURIComponent(slug).replace(/[\s-]+/g, "").toLowerCase();
  if ((normalizedSlug === "이터널리턴" || normalizedSlug === "eternalreturn") && slug !== "eternal-return") {
    redirect("/galleries/eternal-return");
  }

  const supabase = createDataSupabaseClient();
  const authClient = await createServerSupabaseClient();
  const { data: auth } = (await authClient?.auth.getUser()) ?? { data: { user: null } };
  const { data: gallery } = await supabase.from("galleries").select("id,name,slug,description,category,follower_count,post_count").eq("slug", slug).single();
  if (!gallery) notFound();
  const { data: follow } = auth.user
    ? await supabase.from("gallery_follows").select("id").eq("gallery_id", gallery.id).eq("user_id", auth.user.id).maybeSingle()
    : { data: null };
  const { data: dbOfficialSource } = await supabase.from("gallery_official_sources").select("official_site_url,official_shop_url,shop_label,notes").eq("gallery_id", gallery.id).maybeSingle();
  const fallbackOfficialSource = officialSourceForGallery(gallery.slug);
  const officialSource = dbOfficialSource
    ? {
        officialSiteUrl: dbOfficialSource.official_site_url,
        officialShopUrl: dbOfficialSource.official_shop_url ?? undefined,
        shopLabel: dbOfficialSource.shop_label ?? undefined,
        notes: dbOfficialSource.notes ?? undefined
      }
    : fallbackOfficialSource;
  const { data: posts } = await supabase.from("posts").select("id,title,content,post_type,like_count,comment_count,bookmark_count,created_at,profiles(nickname,email)").eq("gallery_id", gallery.id).eq("is_deleted", false).order("created_at", { ascending: false }).limit(20);
  const gallerySummary = await summarizeGallery((posts ?? []).map((post) => `${post.title}\n${post.content}`).join("\n\n"));
  const goodsTargetCount = Math.min(10, Math.max(5, Math.ceil(Number(gallery.post_count ?? 0) / 100)));
  const goodsTerms = termsForGallery(gallery);
  const goodsFilters = goodsTerms.flatMap((term) => [`title.ilike.%${term}%`, `brand.ilike.%${term}%`, `description.ilike.%${term}%`]);
  const { data: goodsRows } = goodsFilters.length
    ? await supabase.from("products").select(productSelect).or(goodsFilters.join(",")).order("is_official_product", { ascending: false }).order("created_at", { ascending: false }).limit(80)
    : { data: [] };
  const localGoods = (goodsRows ?? [])
    .map(productFromDbRow)
    .filter((product) => product.offers.length)
    .map((product) => ({ product, score: scoreProductForTerms(product, goodsTerms) }))
    .filter((item) => item.score > 0)
    .sort(
      (a, b) =>
        b.score - a.score ||
        Number(b.product.isOfficialProduct || b.product.offers.some((offer) => offer.isOfficial)) - Number(a.product.isOfficialProduct || a.product.offers.some((offer) => offer.isOfficial)) ||
        b.product.bookmarkCount - a.product.bookmarkCount
    )
    .map((item) => item.product);
  const externalGoods =
    localGoods.length < goodsTargetCount
      ? (await searchNaverShopping(`${goodsTerms[0] ?? gallery.name} 굿즈`, Math.max(20, goodsTargetCount * 3))).items.map((item) => productFromExternal(item, gallery))
      : [];
  const seenGoods = new Set<string>();
  const goods = [...localGoods, ...externalGoods]
    .filter((product) => {
      const key = product.title.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
      if (!key || seenGoods.has(key)) return false;
      seenGoods.add(key);
      return true;
    })
    .slice(0, goodsTargetCount);

  return { slug, gallery, follow, officialSource, posts: posts ?? [], gallerySummary, goods };
}

export type GalleryDetailData = Awaited<ReturnType<typeof getGalleryDetail>>;
