import type { Metadata } from "next";
import RoomClient from "./RoomClient";

// The room needs its code before rendering; blocking is fine for a game room.
export const instant = false;

export async function generateMetadata({
  params,
}: PageProps<"/room/[code]">): Promise<Metadata> {
  const { code } = await params;
  return {
    title: `Room ${code.toUpperCase()}`,
    robots: { index: false, follow: true, noarchive: true },
  };
}

export default async function Page({ params }: PageProps<"/room/[code]">) {
  const { code } = await params;
  return <RoomClient code={code.toUpperCase()} />;
}
