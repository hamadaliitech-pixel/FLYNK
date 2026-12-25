import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { resetPassword } from "../api/auth";
import { Button } from "@/components/ui/button";
import {
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";

function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      await resetPassword(token, password);
      navigate("/Login");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Password reset failed. Link may have expired.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F3EEE3] px-2">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-xl bg-[#D9541E] p-8 m-5 gap-2 text-white space-y-5"
      >
        <CardHeader>
          <h1 className="text-3xl font-bold">Reset Password</h1>
          <CardTitle className="mt-2 text-gray-300">
            Secure your LYNK account
          </CardTitle>
          <CardDescription>Enter your new password below.</CardDescription>
        </CardHeader>

        <Input
          type="password"
          placeholder="New password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          className="w-full rounded-lg border border-[#456556] bg-[#10261F] p-3 outline-none focus:border-[#D9541E]"
        />

        <Input
          type="password"
          placeholder="Confirm new password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
          className="w-full rounded-lg border border-[#456556] bg-[#10261F] p-3 outline-none focus:border-[#D9541E]"
        />

        {error && <p className="text-sm text-red-400">{error}</p>}

        <Button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-[#D9541E] p-3 font-semibold text-[#10261F] hover:bg-[#D9541E]/95 disabled:opacity-60"
        >
          {loading ? "Resetting..." : "Reset Password"}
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

export default ResetPassword;
