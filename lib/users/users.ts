// Seeded demo accounts. Auth is mocked: picking a user sets a cookie.
export interface User {
  id: string;
  name: string;
  email: string;
}

export const SEED_USERS: User[] = [
  { id: "u_alice", name: "Alice Khan", email: "alice@ajaia.test" },
  { id: "u_bob", name: "Bob Smith", email: "bob@ajaia.test" },
  { id: "u_carol", name: "Carol Lee", email: "carol@ajaia.test" },
];

export function findSeedUser(id: string | undefined | null): User | null {
  return SEED_USERS.find((u) => u.id === id) ?? null;
}
