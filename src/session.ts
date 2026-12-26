import { createContext } from "react";

export interface User {
  id: string;
  email: string;
}

export const UserContext = createContext<User | null>(null);

export type Session =
  | { status: "checking" }
  | { status: "guest" }
  | { status: "signedIn"; user: User }
  | { status: "error" };

type Action =
  { type: "signedIn"; user: User } | { type: "signedOut" } | { type: "failed" };

export function sessionReducer(state: Session, action: Action): Session {
  switch (action.type) {
    case "signedIn":
      return {
        status: "signedIn",
        user: action.user,
      };

    case "signedOut":
      return {
        status: "guest",
      };

    case "failed":
      return { status: "error" };
    default:
      return state;
  }
}
