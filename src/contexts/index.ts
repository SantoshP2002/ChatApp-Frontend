import { createContext } from "react";
import type { AuthContextType, ChatContextType } from "../types";

export const ChatContext = createContext({} as ChatContextType);
export const AuthContext = createContext({} as AuthContextType);
