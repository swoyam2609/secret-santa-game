import RoomClient from "./RoomClient";

// The room needs its code before rendering; blocking is fine for a game room.
export const instant = false;

export default async function Page({ params }: PageProps<"/room/[code]">) {
  const { code } = await params;
  return <RoomClient code={code.toUpperCase()} />;
}
