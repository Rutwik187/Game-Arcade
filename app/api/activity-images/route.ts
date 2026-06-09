import { getActivityImages } from "@/lib/sanity/fetch";
import { NextResponse } from "next/server";

export const revalidate = 60;

export async function GET() {
  try {
    const data = await getActivityImages();
    return NextResponse.json(data);
  } catch (error: any) {
    console.error("Failed to fetch activity images:", error);
    return NextResponse.json(
      { error: "Failed to fetch activity images" },
      { status: 500 },
    );
  }
}
