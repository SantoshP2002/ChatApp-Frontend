import { useContext, useState } from "react";
import { useForm, type SubmitHandler } from "react-hook-form";
import { icons, images } from "../assets";
import type { LoginFormInputs } from "../types";
import Input from "../components/Input";
import { FaLock, FaRegUser } from "react-icons/fa";
import { Button } from "../components/Button";
import { AuthContext } from "../contexts";
import { useNavigate } from "react-router-dom";
import Textarea from "../components/TextArea";

const LoginPage = () => {
  const navigate = useNavigate();

  const [currentState, setCurrentState] = useState<"Signup" | "Login">(
    "Signup"
  );
  const [isSubmitted, setIsSubmitted] = useState(false);

  const { login } = useContext(AuthContext);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormInputs>();
  const onSubmit: SubmitHandler<LoginFormInputs> = (data) => {
    if (currentState === "Signup" && !isSubmitted) {
      setIsSubmitted(true);
      return;
    }

    login(currentState === "Signup" ? "signup" : "login", {
      fullName: data.fullName,
      email: data.email,
      password: data.password,
      bio: data.bio,
    });
    navigate("/");
  };
  return (
    <div className="min-h-screen bg-cover bg-center flex items-center justify-center gap-8 sm:justify-evenly max-sm:flex-col backdrop-blur-2xl">
      {/* Left */}
      <img
        src={images.vertical_logo}
        className="w-[min(30vw,250px)]"
        alt="Logo"
      />
      {/* Right */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="border-2 bg-white/8 text-white border-gray-500 p-6 flex flex-col gap-6 rounded-lg shadow-lg"
      >
        <h2 className="font-medium text-2xl flex justify-between items-center">
          {currentState}
          {isSubmitted && (
            <img
              onClick={() => setIsSubmitted(false)}
              src={icons.arrow}
              className="w-5 cursor-pointer"
              alt="Submit Arrow"
            />
          )}
        </h2>

        {!isSubmitted && (
          <div className="space-y-6 text-left">
            {currentState === "Signup" && (
              <Input
                className="w-full border-b-4 rounded-lg focus:outline-none text-sm"
                register={register("fullName")}
                inputProps={{
                  placeholder: "Enter Full Name...",
                  name: "fullName",
                  required: true,
                }}
                error={errors.fullName?.message}
                icons={{
                  right: {
                    icon: <FaRegUser className="text-gray-500" />,
                  },
                }}
              />
            )}
            <Input
              className="w-full border-b-4 rounded-lg focus:outline-none text-sm"
              register={register("email")}
              inputProps={{
                placeholder: "Enter Your Email...",
                name: "email",
                required: true,
              }}
              error={errors.email?.message}
              icons={{
                right: {
                  icon: <FaRegUser className="text-gray-500" />,
                },
              }}
            />
            <Input
              className="w-full border-b-4 rounded-lg focus:outline-none text-sm"
              register={register("password")}
              inputProps={{
                placeholder: "Enter Your Password...",
                name: "password",
                required: true,
              }}
              error={errors.password?.message}
              icons={{
                right: {
                  icon: <FaLock className="text-gray-500" />,
                },
              }}
            />
          </div>
        )}

        {currentState === "Signup" && isSubmitted && (
          <Textarea
            register={register("bio")}
            textareaProps={{ rows: 4, required: true }}
            error={errors.bio?.message}
          />
        )}

        <Button
          pattern="secondary"
          content={currentState === "Signup" ? "Create Account" : "Login Now"}
          buttonProps={{ type: "submit" }}
        />

        <div className="flex justify-center items-center gap-1 text-sm text-gray-500">
          <input type="checkbox" />
          <p>I agree to the Terms of use & privacy policy.</p>
        </div>

        <div className="flex flex-col gap-2">
          {currentState === "Signup" ? (
            <p className="tex-xs text-gray-600">
              Already have an Account ?{" "}
              <span
                onClick={() => {
                  setCurrentState("Login");
                  setIsSubmitted(false);
                }}
                className="font-medium text-violet-500 cursor-pointer"
              >
                Login Here
              </span>
            </p>
          ) : (
            <p className="tex-xs text-gray-600">
              Create an Account{" "}
              <span
                onClick={() => setCurrentState("Signup")}
                className="font-medium text-violet-500 cursor-pointer"
              >
                Click Here
              </span>
            </p>
          )}
        </div>
      </form>
    </div>
  );
};

export default LoginPage;
