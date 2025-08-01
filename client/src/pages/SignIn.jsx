import React, { useState } from "react";
import { Mail, LockKeyhole, UserRound } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";

const SignIn = () => {
    const { login, loading, error } = useAuth();

    const [form, setForm] = useState({
        nickname: "",
        email: "",
        password: "",
    });

    const handleChange = (e) => {
        const { id, value } = e.target;
        setForm((prev) => ({ ...prev, [id]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        login(form);
    };

    return (
        <div className="flex min-h-screen zmx-auto nunito-unique">
            {/* Left Form Section */}
            <div div className="w-full md:w-1/2 p-10 mx-12 flex flex-col justify-center items-start bg-white" >
                <h2 className="text-3xl font-bold mb-2 font-audiowide">Login</h2>
                <p className="mb-6">
                    If you don't have an account{" "}
                    <a href="/signup" className="text-blue-600 font-semibold hover:underline">
                        Sign up here!
                    </a>
                </p>

                <form onSubmit={handleSubmit} className="w-full">

                    {/* Nickname */}
                    <div className="mb-4">
                        <Label htmlFor="nickname" className="text-sm font-semibold">Nickname</Label>
                        <div className="flex items-center border-b border-gray-400">
                            <UserRound className="mr-2 h-4 w-4" />
                            <Input
                                id="nickname"
                                type="text"
                                value={form.nickname}
                                onChange={handleChange}
                                placeholder="Choose a cool nickname"
                                className="border-none ring-0 focus-visible:ring-0"
                            />
                        </div>
                    </div>

                    {/* Email */}
                    <div className="mb-4">
                        <Label htmlFor="email" className="text-sm font-semibold">Email</Label>
                        <div className="flex items-center border-b border-gray-400">
                            <Mail className="mr-2 h-4 w-4" />
                            <Input
                                id="email"
                                type="email"
                                value={form.email}
                                onChange={handleChange}
                                placeholder="Enter your email address"
                                className="border-none ring-0 focus-visible:ring-0"
                            />
                        </div>
                    </div>

                    {/* Password */}
                    <div className="mb-6">
                        <Label htmlFor="password" className="text-sm font-semibold">Password</Label>
                        <div className="flex items-center border-b border-gray-400">
                            <LockKeyhole className="mr-2 h-4 w-4" />
                            <Input
                                id="password"
                                type="password"
                                value={form.password}
                                onChange={handleChange}
                                placeholder="Enter your password"
                                className="border-none ring-0 focus-visible:ring-0"
                            />
                        </div>
                    </div>

                    {/* Button */}
                    <Button
                        type="submit"
                        className="w-full py-6 font-audiowide text-lg rounded-full bg-black hover:bg-gray-800"
                        disabled={loading}
                    >
                        {loading ? "Logging in..." : "LOGIN"}
                    </Button>

                    {error && <p className="text-red-500 mt-4">{error}</p>}
                </form>
            </div >

            {/* Right Side Image */}
            <div div className="hidden md:block w-1/2" >
                <img src="/AuthBG.png" alt="Pixel UI" className="w-full h-full object-cover" />
            </div >
        </div >
    );
};

export default SignIn;
