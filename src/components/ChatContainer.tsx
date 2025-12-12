import {
  useContext,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import toast from "react-hot-toast";
import assets from "../assets/assets";
import { formatMessageTime } from "../lib/utils";
import Input from "./Input";
import { AuthContext, ChatContext } from "../contexts";

const ChatContainer = () => {
  const scrollEnd = useRef<HTMLDivElement>(null);
  const { messages, selectedUser, setSelectedUser, sendMessage, getMessages } =
    useContext(ChatContext);
  const { authUser, onlineUsers } = useContext(AuthContext);

  const [input, setInput] = useState("");

  //handle sending a text
  const handleSendMessage = async (
    e: KeyboardEvent<HTMLInputElement> | MouseEvent<HTMLImageElement>
  ) => {
    e.preventDefault();

    if (!input?.trim()) return;
    await sendMessage({ text: input.trim() });
    setInput("");
  };
  // Handle sending an Image
  const handleSendImage = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith("image/")) {
      toast.error("Select an Image File!");
      return;
    }
    const reader = new FileReader();

    reader.onloadend = async () => {
      await sendMessage({ image: reader.result as string });
      e.target.value = "";
    };
    reader.readAsDataURL(file);
  };

  useEffect(() => {
    if (!selectedUser) return;
    getMessages(selectedUser._id);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedUser]);

  useEffect(() => {
    if (scrollEnd.current && messages.length > 0) {
      scrollEnd.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  const isOnline = onlineUsers.some((u) => u.userId === selectedUser?._id);

  if (!authUser) {
    return <div className="p-4 text-gray-500">Loading chat...</div>;
  }

  return selectedUser ? (
    <div className="h-full overflow-scroll relative backdrop-blur-lg">
      {/* header */}
      <div className="flex items-center gap-3 py-3 mx-4 border-b border-stone-500">
        <img
          src={selectedUser.profilePic || assets.avatar_icon}
          alt=""
          className="w-8 rounded-full"
        />
        <p className="flex-1 text-lg text-white flex items-center gap-2">
          {selectedUser.fullName}
          <span
            className={`w-2 h-2 rounded-full ${
              isOnline ? "bg-green-500" : "bg-gray-500"
            }`}
          />
        </p>
        <img
          onClick={() => setSelectedUser(null)}
          src={assets.arrow_icon}
          alt=""
          className="md:hidden max-w-7"
        />
        <img src={assets.help_icon} alt="" className=" max-w-5" />
      </div>
      {/* Chat area */}
      <div className="flex flex-col h-[calc(100%-120px)] overflow-y-scroll p-3 pb-6">
        {messages?.map((msg, index) => (
          <div
            key={index}
            className={`flex items-end gap-2 justify-end ${
              msg?.senderId !== authUser?._id && "flex-row-reverse"
            }`}
          >
            {msg?.image ? (
              <img
                src={msg?.image}
                alt=""
                className="max-w-57.5 border border-gray-700 rounded-lg overflow-hidden mb-8"
              />
            ) : (
              <p
                className={`p-2 max-w-50 md:text-sm font-light rounded-lg mb-8 break-all bg-violet-500/30 text-white ${
                  msg?.senderId !== authUser?._id
                    ? "rounded-bl-none"
                    : "rounded-br-none"
                }`}
              >
                {msg?.text}
              </p>
            )}
            <div className="text-center text-xs">
              <img
                src={
                  msg?.senderId === authUser?._id
                    ? authUser?.profilePic || assets.avatar_icon
                    : selectedUser?.profilePic || assets.profile_martin
                }
                alt=""
                className="w-7 rounded-full"
              />
              <p className="text-gray-300">
                {formatMessageTime(msg?.createdAt)}
              </p>
            </div>
          </div>
        ))}
        <div ref={scrollEnd}></div>
      </div>
      {/* -------- bottom area ------- */}
      <div className="absolute bottom-0 left-0 right-0 flex items-center gap-3 p-3">
        <div className="flex-1 px-3 bg-gray-100/10 rounded-full flex items-center gap-2">
          <Input
            className="bg-transparent text-white px-0 py-1 outline-none border-none placeholder:text-gray-300 text-sm"
            inputProps={{
              onChange: (e) => setInput(e.target.value),
              onKeyDown: (e) =>
                e.key === "Enter" ? handleSendMessage(e) : null,
              value: input,
              type: "text",
              placeholder: "Send a Message",
            }}
          />
          <label htmlFor="image w-12 rounded-lg">
            <Input
              className="border-none flex items-center justify-center"
              inputProps={{
                type: "file",
                id: "image",
                accept: "image/png, image/jpeg",
                onChange: handleSendImage,
                className: "sr-only",
              }}
              icons={{
                left: {
                  icon: (
                    <img
                      src={assets.gallery_icon}
                      alt="Send Image"
                      className="w-5 cursor-pointer"
                    />
                  ),
                },
              }}
            />
          </label>
        </div>
        <img
          onClick={(e) => handleSendMessage(e)}
          src={assets.send_button}
          className="w-7 cursor-pointer"
          alt="Send Message"
        />
      </div>
    </div>
  ) : (
    <div className="flex flex-col items-center justify-center gap-2 text-gray-500 bg-white/10 max-md:hidden">
      <img src={assets.logo_icon} className="max-w-16" alt="Logo" />
      <p className="text-lg font-medium text-white">Chat Anytime, Anywhere</p>
    </div>
  );
};

export default ChatContainer;
