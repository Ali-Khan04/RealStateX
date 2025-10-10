import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import Auth from "../Components/Auth";

export default function SignUp() {
  const navigate = useNavigate();
  const { state, dispatch } = useAuth();
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [passwordError, setPasswordError] = useState("");

  const handleInput = (e) => {
    const { id, value } = e.target;
    if (id === "password") {
      setPasswordError(
        value.length > 0 && value.length < 6
          ? "Password must be at least 6 characters long"
          : ""
      );
    }
    setFormData((prevState) => ({
      ...prevState,
      [e.target.id]: e.target.value,
    }));
  };

  const isFormValid = () => {
    return (
      formData.username.trim().length >= 3 &&
      formData.username.trim().length <= 30 &&
      formData.email.trim().length > 0 &&
      formData.password.length >= 6 &&
      passwordError === ""
    );
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!isFormValid()) {
      dispatch({
        type: "setMessage",
        payload: {
          type: "error",
          text: "Please fix errors before submitting.",
        },
      });
      return;
    }

    try {
      dispatch({ type: "isLoading", payload: true });

      const response = await fetch("http://localhost:3000/auth/signup", {
        method: "POST",
        headers: { "Content-type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        dispatch({
          type: "setMessage",
          payload: {
            type: "success",
            text: data.message || "Account Created Successfully",
          },
        });
        setTimeout(() => {
          navigate("/signin");
        }, 2000);
      } else {
        dispatch({
          type: "setMessage",
          payload: {
            type: "error",
            text: data.message || "Error creating account",
          },
        });
      }
    } catch (err) {
      console.error(err);
      dispatch({
        type: "setMessage",
        payload: { type: "error", text: "Network error. Try again!" },
      });
    } finally {
      dispatch({ type: "isLoading", payload: false });
    }
  };

  return (
    <div className="max-w-md mx-auto mt-12 p-6 bg-white rounded-lg shadow-md">
      <h1 className="text-4xl text-center font-extrabold mb-6 text-gray-800">
        Sign Up
      </h1>
      <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
        <input
          className="border p-3 rounded-lg focus:outline-none focus:ring-2 transition border-gray-300 focus:ring-blue-500"
          type="text"
          required
          placeholder="Username (3-30 characters)"
          value={formData.username}
          onChange={handleInput}
          id="username"
          minLength="3"
          maxLength="30"
          disabled={state.isLoading}
        />
        <input
          className="border p-3 rounded-lg focus:outline-none focus:ring-2 transition border-gray-300 focus:ring-blue-500"
          type="email"
          required
          placeholder="Email (example@domain.com)"
          value={formData.email}
          onChange={handleInput}
          id="email"
          disabled={state.isLoading}
        />
        <div className="relative">
          <input
            className={`border p-3 pr-12 rounded-lg focus:outline-none focus:ring-2 transition w-full ${
              passwordError
                ? "border-red-500 focus:ring-red-500"
                : "border-gray-300 focus:ring-blue-500"
            }`}
            type={showPassword ? "text" : "password"}
            required
            placeholder="Password (minimum 6 characters)"
            value={formData.password}
            onChange={handleInput}
            id="password"
            minLength="6"
            disabled={state.isLoading}
          />
          <button
            type="button"
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-sm text-gray-500 hover:text-gray-700"
            onClick={() => setShowPassword(!showPassword)}
            disabled={state.isLoading}
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>
        {passwordError && (
          <p className="text-red-600 text-sm -mt-3">{passwordError}</p>
        )}

        <button
          type="submit"
          disabled={!isFormValid() || state.isLoading}
          className={`font-semibold py-3 rounded-lg transition ${
            isFormValid() && !state.isLoading
              ? "bg-blue-600 text-white hover:bg-blue-700"
              : "bg-gray-400 text-gray-700 cursor-not-allowed"
          }`}
        >
          {state.isLoading ? "Signing Up..." : "Sign Up"}
        </button>
        {state.message.text && (
          <p
            className={`text-center mt-4 font-medium ${
              state.message.type === "success"
                ? "text-green-600"
                : "text-red-600"
            }`}
          >
            {state.message.text}
          </p>
        )}

        <Auth />
      </form>
      <div className="mt-6 text-center text-gray-700">
        <p className="inline mr-2">Have an account?</p>
        <Link
          to="/signin"
          className="inline font-semibold text-blue-600 hover:text-blue-800 transition"
        >
          Sign in
        </Link>
      </div>
    </div>
  );
}
