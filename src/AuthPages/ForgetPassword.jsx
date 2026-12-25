import { useState } from "react";
import { Link } from "react-router-dom";
import { forgotPassword } from "../api/auth";
import { Button } from "@/components/ui/button";
import { CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      const data = await forgotPassword(email);
      setMessage(data.message || "Check your email for the reset link.");
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F3EEE3] px-2">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-xl bg-[#D9541E] p-8 m-5 gap-2 text-white space-y-5 shadow-[0_8px_24px_rgba(17,17,17,0.08),0_2px_6px_rgba(217,84,30,0.06)] hover:shadow-[0_12px_30px_rgba(17,17,17,0.50),0_3px_8px_rgba(217,84,30,0.08)] transition-shadow duration-300"
      >
        <CardHeader>
          <h1 className="text-3xl font-bold">Forgot Password?</h1>
          <CardTitle className="mt-2 text-gray-300">
            Recover your LYNK account
          </CardTitle>
          <CardDescription>
            Enter your email to receive a password reset link.
          </CardDescription>
        </CardHeader>

        <Input
          type="email"
          placeholder="Your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="w-full rounded-lg border border-[#456556] bg-[#10261F] p-3 outline-none focus:border-[#D9541E]"
        />

        {message && <p className="text-sm text-[#D9541E]">{message}</p>}
        {error && <p className="text-sm text-red-400">{error}</p>}

        <Button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-[#D9541E] p-3 font-semibold text-[#10261F] hover:bg-[#D9541E]/95 disabled:opacity-60"
        >
          {loading ? "Sending..." : "Send Reset Link"}
        </Button>

        <CardTitle className="text-center text-sm text-gray-300">
          <Link
            to="/Login"
            className="font-semibold text-[#D9541E] hover:underline"
          >
            Back to Login
          </Link>
        </CardTitle>
      </form>
    </div>
  );
}

export default ForgotPassword;
