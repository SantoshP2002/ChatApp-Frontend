import type { Axios } from "axios";
import type {
  InputHTMLAttributes,
  ReactNode,
  TextareaHTMLAttributes,
} from "react";
import type { UseFormRegisterReturn } from "react-hook-form";
import type { Socket } from "socket.io-client";

export interface ClassName {
  className?: string;
}

interface TBaseInput extends ClassName {
  containerClassName?: string;
  icons?: { left?: TInputIcon; right?: Omit<TInputIcon, "text"> };
  register?: UseFormRegisterReturn;
  label?: string;
  error?: string;
}

type TInputIcon = { text?: string; icon?: ReactNode; onClick?: () => void };

export interface IInput extends TBaseInput {
  inputProps: InputHTMLAttributes<HTMLInputElement>;
}

export interface ITextArea extends Omit<TBaseInput, "icons"> {
  textareaProps: TextareaHTMLAttributes<HTMLTextAreaElement>;
}

// export interface User {
//   _id: string;
//   email: string;
//   fullName: string;
//   profilePic: string;
//   bio: string;
// }

export interface LoginFormInputs {
  fullName: string;
  email: string;
  password: string;
  bio: string;
  acceptTerms?: boolean;
}

export type ProfileFormInputs = {
  avatar: FileList;
  fullName: string;
};

export type ProfilePageProp = {
  user?: {
    fullName: string;
    bio?: string;
    profilePic?: string;
  };
};

export interface IUserData {
  _id: string;
  fullName: string;
  email: string;
}

export interface OnlineUser {
  userId: string;
  socketId?: string;
}

export interface AuthUser {
  _id: string;
  email: string;
  fullName: string;
  profilePic?: string;
  bio?: string;
}

export interface AuthContextType {
  authUser: AuthUser | null;
  onlineUsers: OnlineUser[];
  socket: Socket | null;
  axios: Axios;
  token: string | null;
  login: (state: AuthState, credentials: Credentials) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (body: UpdateProfileBody) => Promise<void>;
}

export type AuthState = "login" | "signup";

export interface Credentials {
  email: string;
  password: string;
  fullName?: string;
  bio?: string;
}

export interface UpdateProfileBody {
  fullName?: string;
  bio?: string;
  profilePic?: string;
}

export interface ChatProviderProps {
  children: ReactNode;
}

export interface IMessage {
  _id: string;
  senderId: string;
  receiverId: string;
  text?: string;
  image?: string;
  createdAt: string;
}

export interface ChatContextType {
  getUsers: () => Promise<void>;
  users: IUser[];
  selectedUser: IUser | null;
  setSelectedUser: React.Dispatch<React.SetStateAction<IUser | null>>;
  messages: IMessage[];
  sendMessage: (messageData: {
    text?: string;
    image?: string;
    receiverId?: string;
  }) => Promise<void>;

  getMessages: (userId: string) => Promise<void>;
  unseenMessages: Record<string, number>;
  setUnseenMessages: React.Dispatch<
    React.SetStateAction<Record<string, number>>
  >;
}

export interface SelectedUser {
  _id: string;
}

export interface MessageType {
  _id: string;
  seen: boolean;
  text: string;
  senderId: string;
  receiverId: string;
  createdAt: string;
}

export interface UnseenMessages {
  [userId: string]: number;
}

export interface IUser {
  _id: string; // required
  fullName: string; // required
  email: string; // required
  bio?: string;
  profilePic?: string; // optional
}
