const KEY = "beerGolfSession";

export interface PlayerResult {
  name: string;
  scores: number[];
  total: number;
}

export function getSession(): PlayerResult[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]");
  } catch {
    return [];
  }
}

export function savePlayer(player: PlayerResult): void {
  const session = getSession();
  const idx = session.findIndex((p) => p.name === player.name);
  if (idx >= 0) {
    session[idx] = player;
  } else {
    session.push(player);
  }
  localStorage.setItem(KEY, JSON.stringify(session));
}

export function clearSession(): void {
  localStorage.removeItem(KEY);
}
