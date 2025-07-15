import React, { useState } from "react"
import { Button } from "@/components/ui/button"
import { useAppContext } from "../../context/AppContext"
import { Menu, X } from "lucide-react"
import { Link } from "react-router-dom"

export default function Navbar() {
    const { link, setLink } = useAppContext()
    const [isOpen, setIsOpen] = useState(false)

    // Define your nav items
    const navItems = [
        { name: "About us", id: "about" },
        { name: "Home", id: "home" },
        { name: "Trending", id: "trending" },
        { name: "Events", id: "events" },
    ]

    return (
        <nav className="bg-[#202020] text-white py-4 px-6 fixed top-0 left-0 right-0 z-50">
            <div className="flex items-center justify-between">
                {/* Left: Logo */}
                <Link to="/app">
                    <div className="font-bold text-lg font-audiowide" onClick={() => setLink("")}>
                        LINKUP
                    </div>
                </Link>

                {/* Center: Desktop Nav */}
                <div className="space-x-8 text-sm hidden md:flex">
                    {navItems.map((item) => (
                        <Link
                            key={item.id}
                            to={`/app/${item.id}`}
                            onClick={() => setLink(item.id)}
                            className={`hover:underline transition ${link === item.id ? "underline" : ""}`}
                        >
                            {item.name}
                        </Link>
                    ))}
                </div>

                {/* Right: Button + Hamburger */}
                <div className="flex items-center space-x-4">
                    <Link to="/app/all/games">
                        <Button className="rounded-full border border-white bg-transparent text-white hover:bg-white hover:text-black transition text-sm px-4 py-2">
                            Start Playing →
                        </Button>
                    </Link>

                    {/* Hamburger */}
                    <button
                        className="md:hidden focus:outline-none"
                        onClick={() => setIsOpen(!isOpen)}
                    >
                        {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                    </button>
                </div>
            </div>

            {/* Mobile Menu */}
            {isOpen && (
                <div className="md:hidden mt-4 space-y-2 text-sm flex flex-col transition duration-300 ease-in-out">
                    {navItems.map((item) => (
                        <Link
                            key={item.id}
                            to={`/app/${item.id}`}
                            onClick={() => {
                                setLink(item.id)
                                setIsOpen(false)
                            }}
                            className={`hover:underline transition ${link === item.id ? "underline" : ""}`}
                        >
                            {item.name}
                        </Link>
                    ))}
                </div>
            )}
        </nav>
    )
}

