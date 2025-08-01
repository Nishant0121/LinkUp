import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

export default function NotFound() {
    const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })
    const [glitchActive, setGlitchActive] = useState(false)
    const [searchValue, setSearchValue] = useState('')

    useEffect(() => {
        const handleMouseMove = (e) => {
            setMousePosition({
                x: (e.clientX / window.innerWidth) * 100,
                y: (e.clientY / window.innerHeight) * 100
            })
        }

        const glitchInterval = setInterval(() => {
            setGlitchActive(true)
            setTimeout(() => setGlitchActive(false), 200)
        }, 3000)

        window.addEventListener('mousemove', handleMouseMove)
        return () => {
            window.removeEventListener('mousemove', handleMouseMove)
            clearInterval(glitchInterval)
        }
    }, [])

    const handleSearch = (e) => {
        if (e.key === 'Enter' && searchValue.trim()) {
            window.location.href = `/search?q=${encodeURIComponent(searchValue)}`
        }
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 relative overflow-hidden flex items-center justify-center p-4">
            {/* Animated background elements */}
            <div className="absolute inset-0">
                <div
                    className="absolute w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse"
                    style={{
                        left: `${mousePosition.x * 0.5}%`,
                        top: `${mousePosition.y * 0.5}%`,
                        transform: 'translate(-50%, -50%)'
                    }}
                />
                <div
                    className="absolute w-64 h-64 bg-blue-500/20 rounded-full blur-2xl animate-pulse"
                    style={{
                        left: `${100 - mousePosition.x * 0.3}%`,
                        top: `${100 - mousePosition.y * 0.3}%`,
                        transform: 'translate(-50%, -50%)'
                    }}
                />
            </div>

            {/* Floating particles */}
            <div className="absolute inset-0 pointer-events-none">
                {[...Array(15)].map((_, i) => (
                    <div
                        key={i}
                        className="absolute w-1 h-1 bg-white/30 rounded-full animate-bounce"
                        style={{
                            left: `${Math.random() * 100}%`,
                            top: `${Math.random() * 100}%`,
                            animationDelay: `${Math.random() * 3}s`,
                            animationDuration: `${2 + Math.random() * 2}s`
                        }}
                    />
                ))}
            </div>

            <div className="text-center z-10 max-w-4xl mx-auto space-y-8">
                {/* Main 404 text with glitch effect */}
                <div className="relative">
                    <h1
                        className={`text-8xl md:text-9xl font-black text-transparent bg-clip-text bg-gradient-to-r from-pink-400 via-purple-400 to-cyan-400 select-none transition-all duration-200 ${glitchActive ? 'animate-pulse transform scale-105' : ''
                            }`}
                        style={{
                            filter: glitchActive ? 'hue-rotate(90deg) saturate(200%)' : 'none'
                        }}
                    >
                        404
                    </h1>
                    {glitchActive && (
                        <>
                            <h1 className="absolute inset-0 text-8xl md:text-9xl font-black text-red-500/50 select-none transform translate-x-1">
                                404
                            </h1>
                            <h1 className="absolute inset-0 text-8xl md:text-9xl font-black text-cyan-500/50 select-none transform -translate-x-1">
                                404
                            </h1>
                        </>
                    )}
                </div>

                {/* Content Card */}
                <Card className="bg-white/10 backdrop-blur-md border-white/20 text-white">
                    <CardContent className="p-8 space-y-6">
                        <div className="space-y-4">
                            <h2 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                                Oops! You've entered the void
                            </h2>
                            <p className="text-lg text-gray-300 max-w-2xl mx-auto leading-relaxed">
                                The page you're looking for has been lost in cyberspace. But don't worry –
                                even astronauts get lost sometimes.
                            </p>
                        </div>

                        {/* Action buttons */}
                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <Button
                                onClick={() => window.history.back()}
                                size="lg"
                                className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
                            >
                                Go Back
                            </Button>

                            <Button
                                onClick={() => window.location.href = '/'}
                                variant="outline"
                                size="lg"
                                className="border-cyan-400 text-cyan-400 hover:bg-cyan-400 hover:text-gray-900 transition-all duration-300 hover:scale-105"
                            >
                                Home Base
                            </Button>
                        </div>


                    </CardContent>
                </Card>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Card className="bg-white/5 backdrop-blur-sm border-white/10 hover:bg-white/10 transition-all duration-300 cursor-pointer group">
                        <CardContent className="p-6 text-center">
                            <div className="text-3xl font-bold text-purple-400 group-hover:text-pink-400 transition-colors duration-300 mb-2">
                                ∞
                            </div>
                            <Badge variant="secondary" className="bg-white/10 text-gray-300 border-0">
                                Possibilities Ahead
                            </Badge>
                        </CardContent>
                    </Card>

                    <Card className="bg-white/5 backdrop-blur-sm border-white/10 hover:bg-white/10 transition-all duration-300 cursor-pointer group">
                        <CardContent className="p-6 text-center">
                            <div className="text-3xl font-bold text-cyan-400 group-hover:text-purple-400 transition-colors duration-300 mb-2">
                                0%
                            </div>
                            <Badge variant="secondary" className="bg-white/10 text-gray-300 border-0">
                                Panic Required
                            </Badge>
                        </CardContent>
                    </Card>

                    <Card className="bg-white/5 backdrop-blur-sm border-white/10 hover:bg-white/10 transition-all duration-300 cursor-pointer group">
                        <CardContent className="p-6 text-center">
                            <div className="text-3xl font-bold text-pink-400 group-hover:text-cyan-400 transition-colors duration-300 mb-2">
                                100%
                            </div>
                            <Badge variant="secondary" className="bg-white/10 text-gray-300 border-0">
                                Still Awesome
                            </Badge>
                        </CardContent>
                    </Card>
                </div>


            </div>

            {/* Subtle grid pattern overlay */}
            <div
                className="absolute inset-0 opacity-5"
                style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Ccircle cx='7' cy='7' r='1'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
                }}
            />
        </div>
    )
}