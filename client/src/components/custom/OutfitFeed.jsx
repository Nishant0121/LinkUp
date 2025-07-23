import React, { useEffect, useState } from "react"
import { useSocket } from '../../context/SocketContext.jsx'
import OutfitCard from "./OutfitCard"
import { getOutfits } from "../../service/RateOutfit.jsx"
import { Loader2 } from 'lucide-react'

const OutfitFeed = () => {
    const [outfits, setOutfits] = useState([])
    const [loading, setLoading] = useState(true)
    const { socket } = useSocket()

    useEffect(() => {
        const fetchOutfits = async () => {
            try {
                const response = await getOutfits()
                setOutfits(response.data.outfits)
            } catch (error) {
                console.error("Error fetching outfits:", error)
            } finally {
                setLoading(false)
            }
        }

        fetchOutfits()

        if (!socket) return

        const handleNewOutfit = (outfit) => {
            setOutfits((prev) => [outfit, ...prev])
        }

        const handleOutfitRated = (data) => {
            setOutfits((prev) =>
                prev.map((o) =>
                    o._id === data.outfitId
                        ? { ...o, averageRating: data.averageRating }
                        : o
                )
            )
        }

        socket.on("newOutfit", handleNewOutfit)
        socket.on("outfitRated", handleOutfitRated)

        return () => {
            socket.off("newOutfit", handleNewOutfit)
            socket.off("outfitRated", handleOutfitRated)
        }
    }, [socket])

    if (loading) {
        return (
            <div className="flex justify-center items-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-purple-600" />
                <span className="ml-2 text-gray-600">Loading outfits...</span>
            </div>
        )
    }

    if (outfits.length === 0) {
        return (
            <div className="text-center py-12">
                <div className="text-6xl mb-4">👗</div>
                <h3 className="text-xl font-semibold text-gray-600 mb-2">No outfits yet</h3>
                <p className="text-gray-500">Be the first to share your amazing style!</p>
            </div>
        )
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {outfits.map((outfit) => (
                <OutfitCard key={outfit._id} outfit={outfit} />
            ))}
        </div>
    )
}

export default OutfitFeed