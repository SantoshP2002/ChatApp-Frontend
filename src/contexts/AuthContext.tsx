import { useEffect, useState, type ReactNode } from "react";
import axios, { AxiosError } from "axios";
import toast from "react-hot-toast";
import { io, type Socket } from "socket.io-client";
import type {
  AuthState,
  Credentials,
  IUserData,
  UpdateProfileBody,
} from "../types";
import { AuthContext } from ".";

const backendUrl = import.meta.env.VITE_BACKEND_URL;
axios.defaults.baseURL = backendUrl;

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [authUser, setAuthUser] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [socket, setSocket] = useState<Socket | null>(null);

  const checkAuth = async () => {
    try {
      const { data } = await axios.get("/api/auth/check");

      if (data.success) {
        setAuthUser(data.user);
        connectSocket(data.user);
      } else {
        localStorage.removeItem("token");
        setToken(null);
        setAuthUser(null);
      }
    } catch (error) {
      const err = error as AxiosError<{ message: string }>;
      console.log(error);
      toast.error(
        err.response?.data?.message || err.message || "Something went wrong"
      );
      localStorage.removeItem("token");
      setToken(null);
      setAuthUser(null);
    }
  };

  // Login function to handle user authentication and socket connection
  const login = async (state: AuthState, credentials: Credentials) => {
    try {
      const { data } = await axios.post(`/api/auth/${state}`, credentials, {
        headers: { Authorization: token },
      });
      if (data.success) {
        setAuthUser(data.userData);
        connectSocket(data.userData);
        setToken(data.token);
        localStorage.setItem("token", data.token);
        toast.success(data.message);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      const err = error as AxiosError<{ message: string }>;
      console.log(error);
      toast.error(
        err.response?.data?.message || err.message || "Something went wrong"
      );
    }
  };

  // Logout function to handle user logout and socket disconnection
  const logout = async () => {
    localStorage.removeItem("token");
    setToken(null);
    setAuthUser(null);
    setOnlineUsers([]);
    delete axios.defaults.headers.common["Authorization"];
    toast.success("User Logout Successfully");
    socket?.disconnect();
  };

  // Update Profile function to handle user Profile updates
  const updateProfile = async (body: UpdateProfileBody) => {
    try {
      const { data } = await axios.put("/api/auth/update-profile", body, {
        headers: { Authorization: token ? `Bearer ${token}` : "" },
      });
      if (data.success) {
        setAuthUser(data?.data?.user);
        toast.success("Profile updated successfully");
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      const err = error as AxiosError<{ message: string }>;
      console.log("Error of updateProfile in AuthContext", error);
      toast.error(
        err.response?.data?.message || err.message || "Something went wrong"
      );
    }
  };

  // Connect socket function to handle socket connection and online users updates

  const connectSocket = (userData: IUserData | null) => {
    if (!userData || socket?.connected) return;
    const newSocket = io(backendUrl, {
      query: {
        userId: userData._id,
      },
    });
    newSocket.connect();
    setSocket(newSocket);
    newSocket.on("getOnlineUser", (userIds) => {
      setOnlineUsers(userIds);
    });
  };
  useEffect(() => {
    (async () => {
      if (token) {
        axios.defaults.headers.common["Authorization"] = token;
        await checkAuth();
      } else {
        delete axios.defaults.headers.common["Authorization"];
        setAuthUser(null);
      }
    })();
  }, [token]);

  const value = {
    token,
    axios,
    authUser,
    onlineUsers,
    socket,
    login,
    logout,
    updateProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
