import Image from "next/image";
import Link from "next/link";
import { Heart, Search, ShoppingBag, Sparkles, Star } from "lucide-react";
import { HomeInterestCarousel } from "@/widgets/home-interest-feed";
import { SafeImage } from "@/shared/ui/safe-image";
import { Badge } from "@/shared/ui/badge";
import { Card } from "@/shared/ui/card";
import { postTypeLabel, tradeValueLabel } from "@/shared/lib/format";
import type { HomePageData } from "../api/get-home-page-data.server";

export function HomePage({ data }: { data: HomePageData }) {  const {
    products,
    galleries,
    posts,
    marketItems,
    interestItems,
    interests,
  } = data;

  const keywords = [
    ...new Set([
      ...(interests.length ? interests : []),
      ...products.map((product) => product.category),
      ...galleries.map((gallery) => gallery.name),
    ]),
  ].slice(0, 10);

  const quickKeywords = keywords.length
    ? keywords
    : [
        "BTS",
        "산리오",
        "포켓몬",
        "원피스",
        "스텔라이브",
        "하이큐",
        "쿠로미",
        "키링",
      ];

  const featureCards = [
    {
      title: "덕질 커뮤니티",
      body: "갤러리에서 덕질 친구들과 소통해요.",
      Icon: Heart,
    },
    {
      title: "굿즈 검색",
      body: "원하는 굿즈를 쉽고 빠르게 찾아요.",
      Icon: Search,
    },
    {
      title: "유저거래",
      body: "판매, 교환, 나눔으로 굿즈를 나눠요.",
      Icon: ShoppingBag,
    },
    {
      title: "AI 도움 글쓰기",
      body: "태그와 굿즈 추천을 도와줘요.",
      Icon: Sparkles,
    },
  ];

  return (
    <div className="space-y-3 2xl:space-y-4 min-[1800px]:space-y-5">
      <section className="relative h-[240px] overflow-hidden rounded-[1.5rem] border-2 border-[#e5c7f1] shadow-[0_14px_38px_rgba(126,80,178,0.07)] md:h-[260px] 2xl:h-[280px] min-[1800px]:h-[300px]">
        <Image
          src="/semoduck-banner-frame.png"
          alt=""
          fill
          priority
          sizes="(max-width: 768px) 100vw, 74rem"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
        />

        <div className="absolute inset-0 bg-gradient-to-r from-white/92 via-white/55 to-transparent" />

        <div className="relative z-10 flex h-full items-center p-5 2xl:p-7 min-[1800px]:p-9">
          <div className="max-w-md 2xl:max-w-xl min-[1800px]:max-w-2xl">
            <h1 className="banner-title text-3xl font-black leading-tight text-[#4a347e] 2xl:text-4xl min-[1800px]:text-5xl">
              세상의 모든 덕질,
              <br />
              <span className="text-[#ff6f9b]">세모덕</span>에서 한 번에!
            </h1>

            <p className="mt-3 text-sm font-bold leading-6 text-[#4f4564] 2xl:text-base 2xl:leading-7">
              굿즈 검색부터 덕질 이야기, 유저거래까지 당신의 덕질 라이프를
              더 즐겁게 만들어줘요!
            </p>

            <div className="mt-4 flex flex-wrap gap-2 2xl:mt-5 2xl:gap-3">
              <Link
                href="/goods"
                className="inline-flex h-9 items-center gap-2 rounded-full bg-white px-4 text-xs font-black text-[#6f4ab4] ring-1 ring-[#e5c7f1] 2xl:h-10 2xl:px-5 2xl:text-sm"
              >
                <Search size={16} /> 굿즈 검색
              </Link>

              <Link
                href="/galleries"
                className="inline-flex h-9 items-center gap-2 rounded-full bg-white px-4 text-xs font-black text-[#208b89] ring-1 ring-[#bfe8e6] 2xl:h-10 2xl:px-5 2xl:text-sm"
              >
                <Star size={16} /> 갤러리 둘러보기
              </Link>

              <Link
                href="/market"
                className="inline-flex h-9 items-center gap-2 rounded-full bg-white px-4 text-xs font-black text-[#ff5f8d] ring-1 ring-[#f4c5d7] 2xl:h-10 2xl:px-5 2xl:text-sm"
              >
                <Heart size={16} /> 유저거래 확인
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-3 md:grid-cols-[1.55fr_0.9fr]">
        <Card className="p-3 2xl:p-4 min-[1800px]:p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-black text-[#3a285f]">인기 갤러리</h2>
            <Link
              href="/galleries"
              className="text-xs font-black text-[#6f4ab4]"
            >
              더보기
            </Link>
          </div>

          <div className="grid grid-cols-3 gap-2 md:grid-cols-6 2xl:gap-3 min-[1800px]:gap-4">
            {galleries.slice(0, 6).map((gallery) => (
              <Link
                key={gallery.id}
                href={`/galleries/${gallery.slug}`}
                className="rounded-xl border border-[#f1dbe8] bg-[#fff8fb] p-1.5 text-center 2xl:p-2 min-[1800px]:p-2.5"
              >
                <div className="relative mx-auto h-12 overflow-hidden rounded-lg bg-[#f7f2fb] 2xl:h-16 min-[1800px]:h-20">
                  <SafeImage
                    src={gallery.thumbnail}
                    alt={gallery.name}
                    kind="gallery"
                    className="h-full w-full object-cover"
                  />
                </div>

                <p className="mt-1 line-clamp-1 text-xs font-black text-[#2f2352] 2xl:text-sm">
                  {gallery.name}
                </p>

                <p className="text-[11px] font-bold text-slate-500 2xl:text-xs">
                  {gallery.followerCount.toLocaleString("ko-KR")}명
                </p>
              </Link>
            ))}
          </div>
        </Card>

        <Card className="relative p-3 2xl:p-4 min-[1800px]:p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-black text-[#3a285f]">
              오늘의 추천 키워드
            </h2>
            <Link href="/goods" className="text-xs font-black text-[#6f4ab4]">
              더보기
            </Link>
          </div>

          <div className="flex flex-wrap gap-2">
            {quickKeywords.map((keyword) => (
              <Link
                key={keyword}
                href={`/goods?q=${encodeURIComponent(keyword)}`}
                className="rounded-full bg-white px-3 py-1.5 text-xs font-black text-[#7a54b9] ring-1 ring-[#ead8f4] hover:bg-[#fff0f6]"
              >
                #{keyword}
              </Link>
            ))}
          </div>
        </Card>
      </section>

      <section className="grid gap-3 md:grid-cols-[minmax(18rem,1fr)_minmax(18rem,1fr)] xl:grid-cols-3">
        <Card className="p-3 2xl:p-4 min-[1800px]:p-5">
          <HomeInterestCarousel items={interestItems} interests={interests} />
        </Card>

        <Card className="p-3 2xl:p-4 min-[1800px]:p-5">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-lg font-black text-[#3a285f]">
              최근 인기 게시글
            </h2>
            <Link
              href="/galleries"
              className="text-xs font-black text-[#6f4ab4]"
            >
              더보기
            </Link>
          </div>

          <div className="divide-y divide-[#f1dbe8]">
            {posts.map((post) => (
              <Link
                key={post.id}
                href={`/posts/${post.id}`}
                className="grid grid-cols-[auto_1fr_auto] items-center gap-2 py-1.5 text-xs"
              >
                <Badge tone="pink">{postTypeLabel(post.type)}</Badge>

                <span className="line-clamp-1 font-bold text-[#2f2352]">
                  {post.title}
                </span>

                <span className="flex items-center gap-2 text-slate-500">
                  <Heart size={12} /> {post.likeCount}
                </span>
              </Link>
            ))}

            {!posts.length && (
              <p className="py-3 text-xs font-bold text-slate-500">
                아직 게시글이 없습니다.
              </p>
            )}
          </div>
        </Card>

        <Card className="relative overflow-hidden p-3 2xl:p-4 min-[1800px]:p-5">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-lg font-black text-[#3a285f]">
              유저거래 핫딜
            </h2>
            <Link href="/market" className="text-xs font-black text-[#6f4ab4]">
              더보기
            </Link>
          </div>

          <div className="space-y-2">
            {marketItems.map((item) => (
              <Link
                key={item.id}
                href={`/market/${item.id}`}
                className="grid grid-cols-[3.5rem_1fr] gap-2 2xl:grid-cols-[4.25rem_1fr] 2xl:gap-3 min-[1800px]:grid-cols-[5rem_1fr]"
              >
                <div className="relative h-12 overflow-hidden rounded-xl bg-[#f7f2fb] 2xl:h-16 min-[1800px]:h-20">
                  <SafeImage
                    src={item.image_url}
                    alt={item.title}
                    kind="product"
                    className="h-full w-full object-cover"
                  />
                </div>

                <div className="min-w-0">
                  <p className="line-clamp-1 text-xs font-black text-[#2f2352] 2xl:text-sm">
                    {item.title}
                  </p>

                  <p className="mt-1 text-xs font-black text-[#ff5f8d] 2xl:text-sm">
                    {tradeValueLabel(item.trade_type, item.price)}
                  </p>

                  <p className="text-[11px] font-bold text-slate-500 2xl:text-xs">
                    {item.galleries?.name ?? "갤러리"}
                  </p>
                </div>
              </Link>
            ))}

            {!marketItems.length && (
              <p className="py-3 text-xs font-bold text-slate-500">
                아직 유저거래 글이 없습니다.
              </p>
            )}
          </div>
        </Card>
      </section>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {featureCards.map(({ title, body, Icon }) => (
          <div
            key={title}
            className="flex gap-3 rounded-2xl bg-white/78 p-3 ring-1 ring-[#f1dbe8] 2xl:p-4 min-[1800px]:gap-4"
          >
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-[#f3e8ff] text-[#8b61c8] 2xl:h-12 2xl:w-12">
              <Icon size={20} />
            </div>

            <div>
              <p className="text-sm font-black text-[#6f4ab4] 2xl:text-base">
                {title}
              </p>

              <p className="mt-0.5 text-xs font-bold leading-5 text-slate-500 2xl:text-sm 2xl:leading-6">
                {body}
              </p>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}