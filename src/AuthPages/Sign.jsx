import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Button } from "@/components/ui/button";
import {
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";

function Signup() {
  const navigate = useNavigate();
  const { signup } = useAuth();

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);

    try {
      const { confirmPassword, ...userData } = formData;
      await signup(userData);
      navigate("/Feed");
    } catch (err) {
      setError(err.response?.data?.message || "Signup failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#F3EEE3] px-5">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-xl bg-[#D9541E] p-8 m-5 gap-2 text-white space-y-5 shadow-[0_8px_24px_rgba(17,17,17,0.08),0_2px_6px_rgba(217,84,30,0.06)] hover:shadow-[0_12px_30px_rgba(17,17,17,0.50),0_3px_8px_rgba(217,84,30,0.08)] transition-shadow duration-300"
      >
        <CardHeader>
          <h1 className="text-3xl font-bold">Create Account</h1>
          <CardDescription className="text-gray-200">
            Enter your details below to create your account
          </CardDescription>
        </CardHeader>

        <Input
          name="username"
          placeholder="Username"
          value={formData.username}
          onChange={handleChange}
          required
          className="w-full rounded-lg border border-[#456556] bg-[#10261F] p-3 outline-none focus:border-[#F3EEE3]"
        />

        <Input
          name="email"
          type="email"
          placeholder="Email"
          value={formData.email}
          onChange={handleChange}
          required
          className="w-full rounded-lg border border-[#456556] bg-[#10261F] p-3 outline-none focus:border-[#F3EEE3]"
        />

        <Input
          name="password"
          type="password"
          placeholder="Password"
          value={formData.password}
          onChange={handleChange}
          required
          className="w-full rounded-lg border border-[#456556] bg-[#10261F] p-3 outline-none focus:border-[#F3EEE3]"
        />

        <Input
          name="confirmPassword"
          type="password"
          placeholder="Confirm Password"
          value={formData.confirmPassword}
          onChange={handleChange}
          required
          className="w-full rounded-lg border border-[#456556] bg-[#10261F] p-3 outline-none focus:border-[#F3EEE3]"
        />

        {error && <p className="text-sm text-red-400">{error}</p>}
        <div className="flex justify-end">

        <Button
          type="submit"
          disabled={loading}
          className="w-1/2 rounded-full bg-[#111111] p-5 font-semibold text-[#D9541E]  hover:bg-[#111111]/99 disabled:opacity-60"
          >
          {loading ? "Creating account..." : "Sign Up"}
        </Button>
          </div>

        
      </form>
      <CardTitle className="text-center text-sm text-gray-500">
          Already have an account?{" "}
          <Link to="/Login" className="font-semibold text-[#111111]">
            Login
          </Link>
        </CardTitle>
    </div>
  );
}

export default Signup;
