import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Button } from "@/components/ui/button";
import { CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

function Login() {
    const navigate = useNavigate();
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const [formData, setFormData] = useState({
        email: "",
        password: "",
    });
    //Handles:
    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            await login(formData);
            navigate("/Feed");
        } catch (err) {
            setError(err.response?.data?.message || "Login failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#F3EEE3] px-2 ">
            <form
                onSubmit={handleSubmit}
                className="w-full max-w-md rounded-xl bg-[#D9541E] p-8 m-5 gap-2 text-white space-y-5 shadow-[0_8px_24px_rgba(17,17,17,0.08),0_2px_6px_rgba(217,84,30,0.06)] hover:shadow-[0_12px_30px_rgba(17,17,17,0.50),0_3px_8px_rgba(217,84,30,0.08)] transition-shadow duration-300"
            >
                <CardHeader>
                    <h1 className="text-3xl font-bold">Welcome Back</h1>
                    <CardTitle className="mt-2 text-gray-300">
                        Login to your LYNK account
                    </CardTitle>
                    <CardDescription>
                        Enter your email below to login to your account
                    </CardDescription>
                </CardHeader>

                <Input
                    name="email"
                    type="email"
                    placeholder="Email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="w-full rounded-lg border border-[#456556] bg-[#10261F] p-3 outline-none focus:border-[#111111]"
                />

                <Input
                    name="password"
                    type="password"
                    placeholder="Password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    className="w-full rounded-lg border border-[#456556] bg-[#10261F] p-3 outline-none focus:border-[#111111]"
                />

                {error && <p className="text-sm text-red-400">{error}</p>}

                <Button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-lg bg-[#111111] p-3 font-semibold text-[#D9541E] hover:bg-[#D9541E]/2095 disabled:opacity-60"
                >
                    {loading ? "Logging in..." : "Login"}
                </Button>

                <CardTitle className="text-center text-sm text-gray-300">
                    Don't have an account?{" "}
                    <Link to="/SignUp" className="font-semibold text-[#111111]">
                        Sign up
                    </Link>
                </CardTitle>
                <CardTitle className="text-right">
                    <Link
                        to="/forgot-password"
                        className="text-sm text-[#111111]/80 hover:underline"
                    >
                        Forgot password?
                    </Link>
                </CardTitle>
            </form>
        </div>
    );
}

export default Login;
