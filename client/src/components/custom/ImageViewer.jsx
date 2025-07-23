import React, { useState, useEffect } from 'react';
import { X, ChevronLeft, ChevronRight, ZoomIn, ZoomOut, RotateCw, Download } from 'lucide-react';
import { Dialog, DialogTitle, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

const ImageViewer = ({ images, initialIndex = 0, isOpen, onClose }) => {
    const [currentIndex, setCurrentIndex] = useState(initialIndex);
    const [zoom, setZoom] = useState(1);
    const [rotation, setRotation] = useState(0);
    const [isDragging, setIsDragging] = useState(false);
    const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
    const [position, setPosition] = useState({ x: 0, y: 0 });

    // Reset states when modal opens/closes or image changes
    useEffect(() => {
        if (isOpen) {
            setCurrentIndex(initialIndex);
            setZoom(1);
            setRotation(0);
            setPosition({ x: 0, y: 0 });
        }
    }, [isOpen, initialIndex]);

    useEffect(() => {
        setZoom(1);
        setRotation(0);
        setPosition({ x: 0, y: 0 });
    }, [currentIndex]);

    // Keyboard navigation
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (!isOpen) return;

            switch (e.key) {
                case 'ArrowLeft':
                    goToPrevious();
                    break;
                case 'ArrowRight':
                    goToNext();
                    break;
                case 'Escape':
                    onClose();
                    break;
                case '+':
                case '=':
                    handleZoomIn();
                    break;
                case '-':
                    handleZoomOut();
                    break;
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, currentIndex]);

    const goToNext = () => {
        setCurrentIndex((prev) => (prev + 1) % images.length);
    };

    const goToPrevious = () => {
        setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
    };

    const handleZoomIn = () => {
        setZoom((prev) => Math.min(prev + 0.25, 3));
    };

    const handleZoomOut = () => {
        setZoom((prev) => Math.max(prev - 0.25, 0.5));
    };

    const handleRotate = () => {
        setRotation((prev) => (prev + 90) % 360);
    };

    const handleDownload = () => {
        const link = document.createElement('a');
        link.href = images[currentIndex];
        link.download = `outfit-image-${currentIndex + 1}.jpg`;
        link.click();
    };

    const handleMouseDown = (e) => {
        if (zoom > 1) {
            setIsDragging(true);
            setDragStart({
                x: e.clientX - position.x,
                y: e.clientY - position.y
            });
        }
    };

    const handleMouseMove = (e) => {
        if (isDragging && zoom > 1) {
            setPosition({
                x: e.clientX - dragStart.x,
                y: e.clientY - dragStart.y
            });
        }
    };

    const handleMouseUp = () => {
        setIsDragging(false);
    };

    const resetImage = () => {
        setZoom(1);
        setRotation(0);
        setPosition({ x: 0, y: 0 });
    };

    if (!images || images.length === 0) return null;

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogTitle className="sr-only">Image Viewer</DialogTitle>
            <DialogContent className="max-w-[95vw] max-h-[95vh] p-0 bg-black/95 border-0">
                <div className="relative w-full h-full flex rounded-2xl flex-col">
                    {/* Header */}
                    <div className="absolute top-0 left-0 rounded-2xl right-0 z-10 bg-gradient-to-b from-black/50 to-transparent p-4">
                        <div className="flex justify-between items-center text-white">
                            <div className="flex items-center gap-4">
                                <span className="text-sm">
                                    {currentIndex + 1} of {images.length}
                                </span>
                                {images.length > 1 && (
                                    <div className="flex gap-1">
                                        {images.map((_, index) => (
                                            <button
                                                key={index}
                                                onClick={() => setCurrentIndex(index)}
                                                className={`w-2 h-2 rounded-full transition-all ${index === currentIndex
                                                    ? 'bg-white'
                                                    : 'bg-white/40 hover:bg-white/60'
                                                    }`}
                                            />
                                        ))}
                                    </div>
                                )}
                            </div>
                            <Button
                                onClick={onClose}
                                variant="ghost"
                                size="sm"
                                className="text-white hover:bg-white/20"
                            >
                                <X className="w-5 h-5" />
                            </Button>
                        </div>
                    </div>

                    {/* Main Image Container */}
                    <div
                        className="flex-1 flex items-center justify-center overflow-hidden rounded-2xl cursor-grab active:cursor-grabbing"
                        onMouseDown={handleMouseDown}
                        onMouseMove={handleMouseMove}
                        onMouseUp={handleMouseUp}
                        onMouseLeave={handleMouseUp}
                    >
                        <img
                            src={images[currentIndex]}
                            alt={`Outfit ${currentIndex + 1}`}
                            className="max-w-full max-h-full object-contain transition-transform duration-200 rounded-2xl select-none"
                            style={{
                                transform: `scale(${zoom}) rotate(${rotation}deg) translate(${position.x / zoom}px, ${position.y / zoom}px)`,
                                cursor: zoom > 1 ? (isDragging ? 'grabbing' : 'grab') : 'default'
                            }}
                            draggable={false}
                        />
                    </div>

                    {/* Navigation Arrows */}
                    {images.length > 1 && (
                        <>
                            <Button
                                onClick={goToPrevious}
                                variant="ghost"
                                size="sm"
                                className="absolute left-4 top-1/2 -translate-y-1/2 text-white hover:bg-white/20 w-12 h-12 rounded-full"
                            >
                                <ChevronLeft className="w-6 h-6" />
                            </Button>
                            <Button
                                onClick={goToNext}
                                variant="ghost"
                                size="sm"
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-white hover:bg-white/20 w-12 h-12 rounded-full"
                            >
                                <ChevronRight className="w-6 h-6" />
                            </Button>
                        </>
                    )}

                    {/* Bottom Controls */}
                    <div className="absolute bottom-0 rounded-2xl left-0 right-0 z-10 bg-gradient-to-t from-black/50 to-transparent p-4">
                        <div className="flex justify-center items-center gap-2">
                            <Button
                                onClick={handleZoomOut}
                                variant="ghost"
                                size="sm"
                                className="text-white hover:bg-white/20"
                                disabled={zoom <= 0.5}
                            >
                                <ZoomOut className="w-4 h-4" />
                            </Button>

                            <Button
                                onClick={resetImage}
                                variant="ghost"
                                size="sm"
                                className="text-white hover:bg-white/20 text-xs px-3"
                            >
                                {Math.round(zoom * 100)}%
                            </Button>

                            <Button
                                onClick={handleZoomIn}
                                variant="ghost"
                                size="sm"
                                className="text-white hover:bg-white/20"
                                disabled={zoom >= 3}
                            >
                                <ZoomIn className="w-4 h-4" />
                            </Button>

                            <div className="w-px h-6 bg-white/20 mx-2" />

                            <Button
                                onClick={handleRotate}
                                variant="ghost"
                                size="sm"
                                className="text-white hover:bg-white/20"
                            >
                                <RotateCw className="w-4 h-4" />
                            </Button>

                            <Button
                                onClick={handleDownload}
                                variant="ghost"
                                size="sm"
                                className="text-white hover:bg-white/20"
                            >
                                <Download className="w-4 h-4" />
                            </Button>
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
};

export default ImageViewer;
