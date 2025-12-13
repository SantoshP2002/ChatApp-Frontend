import { useContext } from "react";
import { images } from "../assets";
import { Button } from "./Button";
import { ChatContext, AuthContext } from "../contexts";
import { Link } from "react-router-dom";

const RightSidebar = () => {
  const { selectedUser, messages } = useContext(ChatContext);
  const { logout } = useContext(AuthContext);

  // Get All Images from the messages
  const msgImages: string[] = messages
    ?.filter((msg) => msg.image)
    .map((msg) => msg.image as string);

  if (!selectedUser) return null;

  return (
    <div
      className={`bg-[#8185B2]/10 text-white w-full relative overflow-y-scroll ${
        selectedUser ? "max-md:hidden" : ""
      }`}
    >
      <div className="pt-16 flex flex-col items-center gap-2 text-xs font-light mx-auto">
        <img
          src={selectedUser?.profilePic || images.avatar}
          className="w-20 aspect-square rounded-full"
          alt="Profile Pic"
        />
        <h1 className="px-10 text-xl font-medium mx-auto flex items-center gap-2">
          {selectedUser.fullName}
        </h1>
        <p className="px-10 mx-auto">{selectedUser.bio}</p>
      </div>
      <hr className="border-[#ffffff50] my-4" />
      {msgImages?.length > 0 && (
        <div className="px-5 text-xs">
          <p>Media</p>
          <div className="mt-2 max-h-50 overflow-y-scroll scroll-smooth pb-10 opacity-80">
            <div className="columns-2 gap-4">
              {msgImages?.map((url, index) => (
                <Link
                  to={url}
                  target="_blank"
                  key={index}
                  className="cursor-pointer rounded mb-4 block"
                >
                  <img
                    src={url}
                    className="h-full rounded-md"
                    alt={`Image ${index}`}
                  />
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Logout Button  */}
      <Button
        content="Logout"
        pattern="secondary"
        className="absolute bottom-5 left-1/2 transform -translate-x-1/2 bg-linear-to-r from-purple-400 to-violet-600 text-white border-none text-sm font-light py-1 px-15  rounded-full cursor-pointer"
        buttonProps={{
          onClick: () => logout(),
        }}
      />
    </div>
  );
};

export default RightSidebar;
