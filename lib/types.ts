export type RoomStatus = "lobby" | "submitting" | "claiming" | "revealed";

export interface PlayerView {
  id: string;
  name: string;
  is_host: boolean;
  submitted: boolean;
  claimed: boolean;
}

export interface PoolGift {
  id: string;
  text: string;
  is_mine: boolean;
  claimed: boolean;
  claimed_by_me: boolean;
}

export interface RevealRow {
  gift_id: string;
  gift: string;
  owner: string;
  claimer: string | null;
  claimer_id: string | null;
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
    claimed_gift_id: string | null;
  } | null;
  players: PlayerView[];
  pool: PoolGift[] | null;
  reveal: RevealRow[] | null;
}
