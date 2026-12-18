export type RoomStatus = "lobby" | "submitting" | "claiming" | "revealed";

export interface PlayerView {
  id: string;
  name: string;
  is_host: boolean;
  submitted: boolean;
  claimed: boolean;
  claimed_count: number;
}

export interface PoolGift {
  id: string;
  text: string;
  is_mine: boolean;
  claimed: boolean;
  claimed_by_me: boolean;
}

export interface ClaimInfo {
  gift_id: string;
  gift: string;
  recipient_id: string;
  recipient: string;
}

export interface RevealRow {
  gift_id: string;
  gift: string;
  owner: string;
  owner_id: string;
  claimer: string | null;
  claimer_id: string | null;
  recipient: string | null;
  recipient_id: string | null;
}

export interface RoomState {
  room: {
    id: string;
    code: string;
    status: RoomStatus;
    gifts_per_person: number;
    host_id: string | null;
    player_count: number;
  };
  me: {
    id: string;
    name: string;
    is_host: boolean;
    submitted: boolean;
    claimed_count: number;
    claims: ClaimInfo[];
  } | null;
  players: PlayerView[];
  pool: PoolGift[] | null;
  reveal: RevealRow[] | null;
}
