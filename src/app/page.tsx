import { redirect } from "next/navigation";
import { HomePage } from "@/_pages/home";
import { getHomePageData } from "@/_pages/home/index.server";

export const revalidate = 3600;

export default async function Page({
  searchParams
}: {
  searchParams?: Promise<{ code?: string; next?: string }>;
}) {
  const params = await searchParams;

  if (params?.code) {
    const callbackParams = new URLSearchParams({
      code: params.code,
      next: params.next ?? "/"
    });
    redirect(`/auth/callback?${callbackParams.toString()}`);
  }

  const data = await getHomePageData();
  return <HomePage data={data} />;
}