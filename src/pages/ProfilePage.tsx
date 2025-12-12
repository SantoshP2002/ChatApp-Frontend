import { useContext, useEffect, useState } from "react";
import Input from "../components/Input";
import { useNavigate } from "react-router-dom";
import { useForm, type SubmitHandler } from "react-hook-form";
import type { ProfileFormInputs } from "../types";
import assets from "../assets/assets";
import { FaRegUser } from "react-icons/fa";
import { Button } from "../components/Button";
import { AuthContext } from "../contexts";

const ProfilePage = () => {
  const auth = useContext(AuthContext);
  const navigate = useNavigate();
  const { authUser, updateProfile } = auth || {};

  const { register, handleSubmit, reset } = useForm<ProfileFormInputs>({
    defaultValues: {
      fullName: authUser?.fullName ?? "",
    },
  });

  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [bio, setBio] = useState(authUser?.bio ?? "");

  useEffect(() => {
    if (authUser) {
      reset({
        fullName: authUser.fullName,
      });
    }
  }, [reset, authUser]);

  if (!auth) return null;

  const onSubmit: SubmitHandler<ProfileFormInputs> = async (data) => {
    console.log("data1111", data);

    const file = data.avatar?.[0] ?? null;
    if (!file) {
      await updateProfile?.({ fullName: data.fullName, bio });
      navigate("/");
      return;
    }
    const render = new FileReader();
    render.readAsDataURL(file);

    render.onload = async () => {
      const base64Image = render.result as string;

      await updateProfile?.({
        profilePic: base64Image,
        fullName: data.fullName,
        bio,
      });
      navigate("/");
    };
    console.log("file 11", file);
  };

  return (
    <div className="min-h-screen bg-cover bg-no-repeat flex items-center justify-center">
      <div className="w-5/6 max-w-3xl backdrop-blur-2xl border border-gray-500 flex items-center justify-center max-sm:flex-col-reverse">
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-5 p-10 flex-1"
        >
          <h3 className="text-lg text-white">Profile Details</h3>
          <div className="flex items-center gap-3 cursor-pointer">
            <input
              type="file"
              id="avatar"
              accept=".png, .jpg, .jpeg"
              className="hidden"
              {...register("avatar", {
                onChange: (e) => {
                  const file = e.target.files?.[0] ?? null;
                  if (file) setSelectedImage(file);
                },
              })}
            />

            <label
              htmlFor="avatar"
              className="flex items-center gap-3 cursor-pointer"
            >
              <img
                src={
                  selectedImage
                    ? URL.createObjectURL(selectedImage)
                    : assets.avatar_icon
                }
                alt="profile"
                className={`w-12 h-12 ${selectedImage && "rounded-full"}`}
              />
              <span className="text-gray-300">Upload Profile Image</span>
            </label>
          </div>

          <div className="relative mb-1">
            <Input
              label="Full Name"
              className="w-full px-4 py-3 pl-8 border-b-2 rounded-lg focus:outline-none text-sm"
              register={register("fullName")}
              inputProps={{
                placeholder: "Your Full Name...",
                name: "fullName",
                type: "text",
                required: true,
              }}
            />
            <FaRegUser className="absolute top-3.5 left-3 text-gray-500" />
          </div>

          <textarea
            placeholder="Write Profile Bio..."
            required
            className="p-2 border border-gray-500 rounded-md focus:outline-none focus:ring-2 focus:ring-violet-500 text-white"
            rows={4}
            onChange={(e) => setBio(e.target.value)}
            value={bio}
          ></textarea>

          <Button
            content="SAVE"
            pattern="secondary"
            buttonProps={{
              type: "submit",
            }}
          />
        </form>
        <img
          src={
            selectedImage
              ? URL.createObjectURL(selectedImage)
              : authUser?.profilePic || assets.logo_icon
          }
          className="max-w-44 aspect-square rounded-full mx-10 max-sm:mt-10"
          alt="profile"
        />
      </div>
    </div>
  );
};

export default ProfilePage;
