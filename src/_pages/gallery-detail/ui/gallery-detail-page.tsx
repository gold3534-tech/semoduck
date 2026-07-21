import Link from "next/link";
import { ExternalLink, PenLine, Users } from "lucide-react";
import { FollowGalleryButton } from "@/features/gallery/follow";
import { ProductCard } from "@/widgets/product-card";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { formatDateTime, postTypeLabel } from "@/shared/lib/format";
import type { GalleryDetailData } from "../api/get-gallery-detail.server";

export function GalleryDetailPage({ data }: { data: GalleryDetailData }) {
  const { slug, gallery, follow, officialSource, posts, gallerySummary, goods } = data;
  return (
    <div className="space-y-4">
      <Card className="relative grid gap-3 overflow-hidden rounded-[1.5rem] border-[#dfc5ee] bg-gradient-to-br from-[#fff8fb] via-white to-[#fff4fa] p-4 md:grid-cols-[1fr_auto]">
        <div><Badge tone="mint">{gallery.category}</Badge><h1 className="mt-2 text-2xl font-black text-[#6f4ab4] md:text-3xl">{gallery.name}</h1><p className="mt-2 max-w-2xl text-sm font-bold leading-6 text-slate-600">{gallery.description}</p></div>
        <div className="flex flex-col items-start justify-between gap-3 md:items-end"><div className="flex gap-3 text-xs font-bold text-slate-500"><span className="inline-flex items-center gap-1"><Users size={14} /> {Number(gallery.follower_count ?? 0).toLocaleString("ko-KR")} 팔로워</span><span>{Number(gallery.post_count ?? 0).toLocaleString("ko-KR")} 게시글</span></div><div className="flex flex-wrap gap-2">{officialSource ? <a href={officialSource.officialSiteUrl} target="_blank" rel="noopener noreferrer"><Button variant="secondary" className="min-h-9 px-3 text-xs"><ExternalLink size={14} /> 공식 SNS</Button></a> : null}{officialSource?.officialShopUrl ? <a href={officialSource.officialShopUrl} target="_blank" rel="noopener noreferrer"><Button variant="secondary" className="min-h-9 px-3 text-xs"><ExternalLink size={14} /> 공식몰</Button></a> : null}<FollowGalleryButton slug={slug} initialFollowed={Boolean(follow)} /><Link href={`/posts/new?gallery=${slug}`}><Button className="min-h-9 px-3 text-xs"><PenLine size={14} /> 글쓰기</Button></Link></div></div>
      </Card>
      <div className="grid gap-4 lg:grid-cols-[1fr_17rem]">
        <section className="space-y-3"><h2 className="text-xl font-black text-[#2f2352]">갤러리 최신글</h2>{(posts ?? []).map((post) => { const profile = Array.isArray(post.profiles) ? post.profiles[0] : post.profiles; return <Link key={post.id} href={`/posts/${post.id}`} className="block"><Card className="p-3 transition hover:bg-[#fff5fa]"><div className="flex flex-wrap items-center gap-2"><Badge tone="pink">{postTypeLabel(post.post_type)}</Badge><span className="text-xs font-bold text-slate-500">{profile?.nickname ?? profile?.email ?? "회원"}</span><span className="text-xs font-bold text-slate-400">{formatDateTime(post.created_at)}</span></div><p className="mt-1.5 text-base font-black text-[#2f2352]">{post.title}</p><p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-600">{post.content}</p><p className="mt-2 text-xs font-bold text-slate-500">좋아요 {post.like_count} · 댓글 {post.comment_count} · 스크랩 {post.bookmark_count}</p></Card></Link>; })}{!(posts ?? []).length && <Card>아직 작성된 글이 없습니다.</Card>}</section>
        <aside className="space-y-4">
          <Card className="p-4">
            <p className="text-sm font-black text-[#ff6f9b]">AI 인기 키워드</p>
            <p className="mt-2 text-sm font-bold leading-6 text-slate-600">{gallerySummary.summary}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {gallerySummary.keywords.slice(0, 6).map((keyword) => (
                <Badge key={keyword}>#{keyword}</Badge>
              ))}
            </div>
          </Card>
          <div><p className="text-sm font-black text-berry">공식몰 우선</p><h2 className="mt-1 text-xl font-black">이 갤러리 추천 굿즈</h2></div>
          <div className="grid gap-4">{goods.map((product) => <ProductCard key={product.id} product={product} />)}</div>
          {!goods.length && <Card>아직 연결된 굿즈가 없습니다.</Card>}
        </aside>
      </div>
    </div>
  );
}
