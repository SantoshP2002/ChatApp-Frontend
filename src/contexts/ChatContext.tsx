import { useContext, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { AuthContext, ChatContext } from ".";
import type {
  ChatProviderProps,
  IUser,
  MessageType,
  UnseenMessages,
} from "../types";
import type { AxiosError } from "axios";

export const ChatProvider = ({ children }: ChatProviderProps) => {
  const [messages, setMessages] = useState<MessageType[]>([]);
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState<IUser | null>(null);
  const [unseenMessages, setUnseenMessages] = useState<UnseenMessages>({});
  const { socket, axios, authUser } = useContext(AuthContext);
  const getUsers = async () => {
    try {
      const { data } = await axios.get("/api/messages/users");

      if (data.success) {
        setUsers(data.users);
        setUnseenMessages(data.unseenMessage);
      }
    } catch (error) {
      const err = error as AxiosError<{ message: string }>;
      console.log(error);
      toast.error(
        err.response?.data?.message || err.message || "Something went wrong"
      );
    }
  };
  // Function to get messages for selected user
  const getMessages = async (userId: string) => {
    try {
      const { data } = await axios.get(`/api/messages/${userId}`);
      if (data.success) {
        setMessages(data.messages);
      }
    } catch (error) {
      const err = error as AxiosError<{ message: string }>;
      console.log(error);
      toast.error(
        err.response?.data?.message || err.message || "Something went wrong"
      );
    }
  };

  // Function to send message to selected user
  const sendMessage = async (messageData: {
    text?: string;
    image?: string;
    receiverId?: string;
  }) => {
    if (!selectedUser?._id) {
      toast.error("No user selected");
      return;
    }
    try {
      const { data } = await axios.post(
        `/api/messages/send/${selectedUser._id}`,
        messageData
      );

      if (data.success) {
        setMessages((preveMessages) => [...preveMessages, data.newMessage]);
        socket?.emit("sendMessage", data.newMessage);
      }
    } catch (error) {
      const err = error as AxiosError<{ message: string }>;
      console.log(error);
      toast.error(
        err.response?.data?.message || err.message || "Something went wrong"
      );
    }
  };

  useEffect(() => {
    if (!socket) return;

    const handleNewMessage = (newMessage: MessageType) => {
      const isForMe = newMessage.receiverId === authUser?._id;

      // message between logged-in user and selected user
      if (
        selectedUser &&
        (newMessage.senderId === selectedUser._id ||
          newMessage.receiverId === selectedUser._id)
      ) {
        newMessage.seen = true;
        setMessages((prev) => {
          const exists = prev.some((msg) => msg._id === newMessage._id);
          if (exists) return prev;
          return [...prev, newMessage];
        });
        axios.put(`/api/messages/mark/${newMessage._id}`);
      } else if (isForMe) {
        setUnseenMessages((prev) => ({
          ...prev,
          [newMessage.senderId]: (prev[newMessage.senderId] || 0) + 1,
        }));
      }
    };

    socket.on("newMessage", handleNewMessage);

    return () => {
      socket.off("newMessage", handleNewMessage);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [socket, selectedUser, authUser]);

  useEffect(() => {
    (async () => {
      if (selectedUser) {
        await getMessages(selectedUser._id);
        setUnseenMessages((prev) => ({
          ...prev,
          [selectedUser._id]: 0,
        }));
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedUser]);

  const value = {
    messages,
    users,
    selectedUser,
    unseenMessages,
    getUsers,
    sendMessage,
    setSelectedUser,
    setUnseenMessages,
    getMessages,
  };

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
};
