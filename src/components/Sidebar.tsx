import { useNavigate } from "react-router-dom";
import { icons, images } from "../assets";
import Input from "./Input";
import { useContext, useEffect, useState } from "react";
import { AuthContext, ChatContext } from "../contexts";
import useOutsideClick from "../hooks/useOutsideClick";

const Sidebar = () => {
  const {
    getUsers,
    users,
    selectedUser,
    setSelectedUser,
    unseenMessages,
    setUnseenMessages,
  } = useContext(ChatContext);
  const { logout, onlineUsers } = useContext(AuthContext);
  const [popupIsOpen, setPopupIsOpen] = useState<boolean>(false);
  const navigate = useNavigate();
  const [input, setInput] = useState<string>("");

  const outSideClickRef = useOutsideClick<HTMLDivElement>(() => {
    setPopupIsOpen(false);
  });
  const filteredUsers = input
    ? users.filter((user) =>
        user.fullName.toLowerCase().includes(input.toLowerCase())
      )
    : users;

  useEffect(() => {
    getUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onlineUsers]);

  console.log("OnlineUsers", onlineUsers);

  return (
    <div
      className={`bg-[#8185B2]/10 h-full p-5 rounded-r-xl overflow-y-scroll text-white ${
        selectedUser ? "max-md:hidden" : ""
      }`}
    >
      <div className="pb-5">
        <div className="flex justify-between items-center">
          <img src={images.horizontal_logo} alt="logo" className="max-w-40" />
          <div className="relative py-2" ref={outSideClickRef}>
            <img
              src={icons.menu}
              alt="menu"
              role="button"
              className="w-5 h-5 cursor-pointer"
              onClick={() => setPopupIsOpen(!popupIsOpen)}
              onMouseEnter={() => setPopupIsOpen(true)}
            />
            {popupIsOpen && (
              <div
                onMouseLeave={() => setPopupIsOpen(false)}
                className="absolute top-full right-0 z-20 w-32 p-5 rounded-md bg-[#282142] border border-gray-500 text-gray-100"
              >
                <p
                  onClick={() => navigate("/profile")}
                  className="cursor-pointer text-sm "
                >
                  Edit Profile
                </p>
                <hr className="my-2 border-t border-gray-500" />
                <p onClick={() => logout()} className="cursor-pointer text-sm">
                  Logout
                </p>
              </div>
            )}
          </div>
        </div>
        {/* Search Bar */}
        <Input
          containerClassName="bg-[#282142] rounded-full mt-4 px-4"
          className="bg-transparent border-none outline-none text-xs flex-1"
          inputProps={{
            onChange: (e) => setInput(e.target.value),
            type: "text",
            placeholder: "Search User...",
          }}
          icons={{
            left: {
              icon: <img src={icons.search} alt="Search" className="w-4" />,
            },
          }}
        />
      </div>

      <div className="flex flex-col">
        {filteredUsers?.map((user, index) => {
          const isOnline = onlineUsers.some(
            (onlineUser) => onlineUser.userId === user._id
          );

          return (
            <div
              onClick={() => {
                setSelectedUser(user);
                setUnseenMessages((prev) => ({ ...prev, [user._id]: 0 }));
              }}
              key={index}
              className={`relative flex items-center gap-2 p-2 pl-4 rounded cursor-pointer max-sm:text-sm ${
                selectedUser?._id === user._id && "bg-[#282142]/50"
              }`}
            >
              <img
                src={user?.profilePic || images.avatar}
                alt="Profile Pic"
                className="w-8.75 aspect-square rounded-full"
              />
              <div className="flex flex-col leading-5">
                <p>{user.fullName}</p>
                <span
                  className={`text-xs ${
                    isOnline ? "text-green-400" : "text-gray-400"
                  }`}
                >
                  {isOnline ? "Online" : "Offline"}
                </span>
              </div>
              {unseenMessages?.[user._id] > 0 && (
                <p className="absolute top-4 right-4 text-xs h-5 w-5 flex justify-center items-center rounded-full bg-violet-500/50">
                  {unseenMessages[user._id]}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Sidebar;
