import React, { useState } from "react";
import { Star, Heart, MessageCircle } from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import EmojiSlider from "./EmojiSlider";
import ImageViewer from "./ImageViewer";

const OutfitCard = ({ outfit, onRate }) => {
    const [isImageViewerOpen, setIsImageViewerOpen] = useState(false);
    const [selectedImageIndex, setSelectedImageIndex] = useState(0);

    const renderStars = (rating) => {
        return Array.from({ length: 5 }, (_, i) => (
            <Star
                key={i}
                className={`w-4 h-4 ${i < Math.floor(rating)
                    ? 'text-yellow-400 fill-current'
                    : i < rating
                        ? 'text-yellow-400 fill-current opacity-50'
                        : 'text-gray-300'
                    }`}
            />
        ));
    };

    const handleImageClick = (index) => {
        setSelectedImageIndex(index);
        setIsImageViewerOpen(true);
    };

    return (
        <>
            <Card className="overflow-hidden hover:shadow-xl transition-shadow duration-300 bg-white">
                <CardHeader className="p-0">
                    {/* Image Gallery */}
                    <div className="relative">
                        {outfit.images.length === 1 ? (
                            <img
                                src={outfit.images[0]}
                                alt="outfit"
                                className="w-full h-64 object-cover cursor-pointer hover:opacity-90 transition-opacity"
                                onClick={() => handleImageClick(0)}
                            />
                        ) : (
                            <div className="grid grid-cols-2 gap-1">
                                {outfit.images.slice(0, 4).map((img, i) => (
                                    <div key={i} className="relative">
                                        <img
                                            src={img}
                                            alt={`outfit ${i + 1}`}
                                            className="w-full h-32 object-cover cursor-pointer hover:opacity-90 transition-opacity"
                                            onClick={() => handleImageClick(i)}
                                        />
                                        {i === 3 && outfit.images.length > 4 && (
                                            <div
                                                className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center cursor-pointer hover:bg-opacity-40 transition-all"
                                                onClick={() => handleImageClick(i)}
                                            >
                                                <span className="text-white font-semibold">
                                                    +{outfit.images.length - 4}
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Rating Overlay */}
                        <div className="absolute top-2 right-2 bg-white bg-opacity-90 backdrop-blur-sm rounded-full px-2 py-1 flex items-center gap-1">
                            <div className="flex">{renderStars(outfit.averageRating)}</div>
                            <span className="text-sm font-medium text-gray-700">
                                {outfit.averageRating.toFixed(1)}
                            </span>
                        </div>
                    </div>
                </CardHeader>

                <CardContent className="p-4">
                    {/* Description */}
                    <p className="text-gray-800 mb-3 line-clamp-2">{outfit.description}</p>

                    {/* Tags */}
                    {outfit.tags && outfit.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mb-4">
                            {outfit.tags.slice(0, 3).map((tag, i) => (
                                <Badge
                                    key={i}
                                    variant="secondary"
                                    className="text-xs bg-purple-100 text-purple-700 hover:bg-purple-200"
                                >
                                    {tag.trim()}
                                </Badge>
                            ))}
                            {outfit.tags.length > 3 && (
                                <Badge variant="secondary" className="text-xs">
                                    +{outfit.tags.length - 3}
                                </Badge>
                            )}
                        </div>
                    )}

                    {/* Rating Slider */}
                    <div className="border-t pt-4">
                        <EmojiSlider outfitId={outfit._id} onRate={onRate} />
                    </div>


                </CardContent>
            </Card>

            {/* Image Viewer Modal */}
            <ImageViewer
                images={outfit.images}
                initialIndex={selectedImageIndex}
                isOpen={isImageViewerOpen}
                onClose={() => setIsImageViewerOpen(false)}
            />
        </>
    );
};

export default OutfitCard;