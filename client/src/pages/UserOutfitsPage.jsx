import React, { useState } from 'react'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import OutfitUploader from '../components/custom/OutfitUploader'
import OutfitFeed from '../components/custom/OutfitFeed'
import { Link, useNavigate } from 'react-router-dom'

export default function RateMyOutfit() {
    const [isUploaderOpen, setIsUploaderOpen] = useState(false)
    const user = JSON.parse(localStorage.getItem('user'))
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-indigo-50">
            <div className="container mx-auto px-4 py-8">
                {/* Header */}
                <div className="text-center mb-8">
                    <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-4">
                        Rate My Outfit 👗
                    </h1>
                    <p className="text-gray-600 text-lg">Share your style and get feedback from the community</p>
                </div>

                {/* Upload Button */}
                <div className="flex justify-center mb-8 space-x-4">
                    <Button
                        onClick={() => setIsUploaderOpen(true)}
                        className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-8 py-3 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 flex items-center gap-2"
                    >
                        <Plus className="w-5 h-5" />
                        Share Your Outfit
                    </Button>
                    <Button
                        onClick={() => navigate('/app/user/outfit')}
                        className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-8 py-3 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 flex items-center gap-2">
                        <Plus className="w-5 h-5" />
                        View All Outfits
                    </Button>
                </div>

                {/* Outfit Feed */}
                <OutfitFeed />

                {/* Upload Modal */}
                <OutfitUploader
                    userId={user._id}
                    isOpen={isUploaderOpen}
                    onClose={() => setIsUploaderOpen(false)}
                />
            </div>
        </div>
    )
}