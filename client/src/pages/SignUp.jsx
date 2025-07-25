import React, { useState } from "react";
import { Mail, UserRound, LockKeyhole } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";

const SignUp = () => {
    const { register, loading, error } = useAuth();

    const [form, setForm] = useState({
        email: "",
        nickname: "",
        password: "",
        confirmPassword: "",
        gender: "male",
    });

    const handleChange = (e) => {
        const { id, value } = e.target;
        setForm((prev) => ({ ...prev, [id]: value }));
    };

    const handleGenderChange = (value) => {
        setForm((prev) => ({ ...prev, gender: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (form.password !== form.confirmPassword) {
            alert("Passwords do not match!");
            return;
        }

        register(form);
    };

    return (
        <div className="flex min-h-screen nunito-unique">
            {/* Left Form Section */}
            <div className="w-full md:w-1/2 p-10 mx-12 flex flex-col justify-center items-start bg-white">
                <h2 className="text-3xl font-bold mb-2 font-audiowide">Sign up</h2>
                <p className="mb-6">
                    If you already have an account register
                    <br />
                    You can{" "}
                    <a href="/signin" className="text-blue-600 font-semibold hover:underline">
                        Login here !
                    </a>
                </p>

                <form onSubmit={handleSubmit} className="w-full">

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

                    {/* Password */}
                    <div className="mb-4">
                        <Label htmlFor="password" className="text-sm font-semibold">Password</Label>
                        <div className="flex items-center border-b border-gray-400">
                            <LockKeyhole className="mr-2 h-4 w-4" />
                            <Input
                                id="password"
                                type="password"
                                value={form.password}
                                onChange={handleChange}
                                placeholder="Enter your Password"
                                className="border-none ring-0 focus-visible:ring-0"
                            />
                        </div>
                    </div>

                    {/* Confirm Password */}
                    <div className="mb-4">
                        <Label htmlFor="confirmPassword" className="text-sm font-semibold">Confirm Password</Label>
                        <div className="flex items-center border-b border-gray-400">
                            <LockKeyhole className="mr-2 h-4 w-4" />
                            <Input
                                id="confirmPassword"
                                type="password"
                                value={form.confirmPassword}
                                onChange={handleChange}
                                placeholder="Confirm your Password"
                                className="border-none ring-0 focus-visible:ring-0"
                            />
                        </div>
                    </div>

                    {/* Gender */}
                    <div className="mb-6">
                        <Label className="block mb-2 text-sm font-semibold">Gender</Label>
                        <RadioGroup
                            onValueChange={handleGenderChange}
                            defaultValue={form.gender}
                            className="flex gap-6"
                        >
                            {["male", "female", "other"].map((g) => (
                                <div key={g} className="flex items-center space-x-2">
                                    <RadioGroupItem value={g} id={g} />
                                    <Label htmlFor={g}>{g.charAt(0).toUpperCase() + g.slice(1)}</Label>
                                </div>
                            ))}
                        </RadioGroup>
                    </div>

                    {/* Button */}
                    <Button
                        type="submit"
                        className="w-full py-6 font-audiowide text-lg rounded-full bg-black hover:bg-gray-800"
                        disabled={loading}
                    >
                        {loading ? "Registering..." : "REGISTER"}
                    </Button>

                    {error && <p className="text-red-500 mt-4">{error}</p>}
                </form>
            </div>

            {/* Right Side Image */}
            <div className="hidden md:block w-1/2">
                <img src="/AuthBG.png" alt="Pixel UI" className="w-full h-full object-cover" />
            </div>
        </div>
    );
};

export default SignUp;
