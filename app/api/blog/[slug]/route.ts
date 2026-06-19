import { getPost } from "@/lib/sanity/fetch";
import { NextRequest, NextResponse } from "next/server";

export const revalidate = 60;

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  try {
    const { slug } = await params;
    const data = await getPost(slug);
    return NextResponse.json(data);
  } catch (error: any) {
    console.error("Failed to fetch blog post:", error);
    return NextResponse.json(
      { error: "Failed to fetch blog post" },
      { status: 500 },
    );
  }
}
