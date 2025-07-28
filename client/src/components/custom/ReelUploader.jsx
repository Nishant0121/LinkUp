import { useState, useRef } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-hot-toast';
import axios from 'axios';
import {
    Upload,
    Video,
    X,
    Play,
    Pause,
    Hash,
    Type,
    Sparkles,
    FileVideo,
    Check,
    Loader2
} from 'lucide-react';

export default function ReelUploader({ onUploadSuccess }) {
    const [caption, setCaption] = useState('');
    const [tags, setTags] = useState('');
    const [videoPreview, setVideoPreview] = useState(null);
    const [videoFile, setVideoFile] = useState(null);
    const [isUploading, setIsUploading] = useState(false);
    const [isPlaying, setIsPlaying] = useState(false);
    const [dragActive, setDragActive] = useState(false);
    const fileInputRef = useRef(null);
    const videoRef = useRef(null);
    const { token } = useAuth();

    const handleFileChange = (file) => {
        if (!file) return;

        // Check file type
        if (!file.type.includes('video')) {
            toast.error('Please upload a video file');
            return;
        }

        // Check file size (50MB limit)
        if (file.size > 50 * 1024 * 1024) {
            toast.error('Video must be less than 50MB');
            return;
        }

        // Create preview
        const videoURL = URL.createObjectURL(file);
        setVideoPreview(videoURL);
        setVideoFile(file);
    };

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);

        const files = e.dataTransfer.files;
        if (files && files[0]) {
            handleFileChange(files[0]);
        }
    };

    const toggleVideoPlayback = () => {
        if (videoRef.current) {
            if (isPlaying) {
                videoRef.current.pause();
            } else {
                videoRef.current.play();
            }
            setIsPlaying(!isPlaying);
        }
    };

    const removeVideo = () => {
        if (videoPreview) {
            URL.revokeObjectURL(videoPreview);
        }
        setVideoPreview(null);
        setVideoFile(null);
        setIsPlaying(false);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!videoFile) {
            toast.error('Please select a video');
            return;
        }

        setIsUploading(true);
        const formData = new FormData();
        formData.append('video', videoFile);
        formData.append('caption', caption);
        formData.append('tags', tags);

        try {
            const response = await axios.post('http://localhost:5000/api/reels/upload', formData, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'multipart/form-data'
                }
            });

            if (response.status !== 200) {
                throw new Error(response.data.message || 'Upload failed');
            }

            toast.success('🎉 Reel uploaded successfully!');

            // Reset form
            setCaption('');
            setTags('');
            removeVideo();

            if (onUploadSuccess) onUploadSuccess();
        } catch (error) {
            console.error('Upload error:', error);
            toast.error(error.response?.data?.message || 'Failed to upload reel');
        } finally {
            setIsUploading(false);
        }
    };

    const formatTags = (tagString) => {
        return tagString.split(',').map(tag => tag.trim()).filter(tag => tag);
    };

    return (
        <div className="p-6 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 rounded-2xl border border-white/10 shadow-2xl max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-center space-x-3 mb-6">
                <div className="p-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg">
                    <Sparkles className="h-6 w-6 text-white" />
                </div>
                <div>
                    <h2 className="text-2xl font-bold text-white">Create Reel</h2>
                    <p className="text-white/60 text-sm">Share your moment with the world</p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Video Upload Area */}
                <div className="space-y-4">
                    <label className="block text-white font-medium items-center space-x-2">
                        <Video className="h-5 w-5" />
                        <span>Video (max 30s, 50MB)</span>
                    </label>

                    {!videoPreview ? (
                        <div
                            className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all duration-300 cursor-pointer ${dragActive
                                ? 'border-purple-500 bg-purple-500/10'
                                : 'border-white/20 hover:border-white/40 hover:bg-white/5'
                                }`}
                            onDragEnter={handleDrag}
                            onDragLeave={handleDrag}
                            onDragOver={handleDrag}
                            onDrop={handleDrop}
                            onClick={() => fileInputRef.current?.click()}
                        >
                            <Input
                                type="file"
                                ref={fileInputRef}
                                onChange={(e) => handleFileChange(e.target.files[0])}
                                accept="video/*"
                                className="hidden"
                            />

                            <div className="space-y-4">
                                <div className="mx-auto w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                                    <Upload className="h-8 w-8 text-white" />
                                </div>
                                <div>
                                    <p className="text-white font-medium text-lg">
                                        {dragActive ? 'Drop your video here' : 'Upload your video'}
                                    </p>
                                    <p className="text-white/60 text-sm mt-1">
                                        Drag and drop or click to browse
                                    </p>
                                </div>
                                <div className="flex items-center justify-center space-x-4 text-xs text-white/40">
                                    <span className="flex items-center space-x-1">
                                        <FileVideo className="h-4 w-4" />
                                        <span>MP4, MOV, AVI</span>
                                    </span>
                                    <span>•</span>
                                    <span>Max 50MB</span>
                                    <span>•</span>
                                    <span>Up to 30s</span>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="relative rounded-xl overflow-hidden bg-black">
                            <video
                                ref={videoRef}
                                src={videoPreview}
                                className="w-full h-auto max-h-80 object-contain"
                                poster=""
                                onEnded={() => setIsPlaying(false)}
                            />

                            {/* Video Controls Overlay */}
                            <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity duration-300">
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className="h-16 w-16 bg-black/50 backdrop-blur-sm text-white hover:bg-black/70"
                                    onClick={toggleVideoPlayback}
                                >
                                    {isPlaying ? <Pause className="h-8 w-8" /> : <Play className="h-8 w-8 ml-1" />}
                                </Button>
                            </div>

                            {/* Remove Button */}
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="absolute top-2 right-2 h-8 w-8 bg-black/50 backdrop-blur-sm text-white hover:bg-red-500/80"
                                onClick={removeVideo}
                            >
                                <X className="h-4 w-4" />
                            </Button>
                        </div>
                    )}
                </div>

                {/* Caption Input */}
                <div className="space-y-3">
                    <label className="block text-white font-medium flex items-center space-x-2">
                        <Type className="h-5 w-5" />
                        <span>Caption</span>
                    </label>
                    <div className="relative">
                        <Textarea
                            value={caption}
                            onChange={(e) => setCaption(e.target.value)}
                            placeholder="Tell your story... What's happening in your reel?"
                            rows={3}
                            className="w-full bg-white/5 backdrop-blur-sm border border-white/20 text-white placeholder-white/50 rounded-xl p-4 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 resize-none"
                            maxLength={500}
                        />
                        <div className="absolute bottom-3 right-3 text-xs text-white/40">
                            {caption.length}/500
                        </div>
                    </div>
                </div>

                {/* Tags Input */}
                <div className="space-y-3">
                    <label className="block text-white font-medium flex items-center space-x-2">
                        <Hash className="h-5 w-5" />
                        <span>Tags</span>
                    </label>
                    <Input
                        type="text"
                        value={tags}
                        onChange={(e) => setTags(e.target.value)}
                        placeholder="fun, summer, dance, trending"
                        className="w-full bg-white/5 backdrop-blur-sm border border-white/20 text-white placeholder-white/50 rounded-xl p-4 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20"
                    />
                    {tags && (
                        <div className="flex flex-wrap gap-2 mt-2">
                            {formatTags(tags).map((tag, index) => (
                                <span
                                    key={index}
                                    className="px-3 py-1 bg-purple-500/20 text-purple-300 rounded-full text-sm border border-purple-500/30"
                                >
                                    #{tag}
                                </span>
                            ))}
                        </div>
                    )}
                </div>

                {/* Upload Button */}
                <Button
                    type="submit"
                    disabled={isUploading || !videoFile}
                    className="w-full h-12 bg-gradient-to-r from-purple-500 via-pink-500 to-red-500 hover:from-purple-600 hover:via-pink-600 hover:to-red-600 text-white font-semibold rounded-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-lg shadow-purple-500/25"
                >
                    {isUploading ? (
                        <div className="flex items-center space-x-2">
                            <Loader2 className="h-5 w-5 animate-spin" />
                            <span>Uploading...</span>
                        </div>
                    ) : (
                        <div className="flex items-center space-x-2">
                            <Check className="h-5 w-5" />
                            <span>Share Reel</span>
                        </div>
                    )}
                </Button>

                {/* Upload Progress */}
                {isUploading && (
                    <div className="space-y-2">
                        <div className="w-full bg-white/10 rounded-full h-2">
                            <div className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full animate-pulse" style={{ width: '100%' }} />
                        </div>
                        <p className="text-center text-white/60 text-sm">
                            Processing your amazing reel...
                        </p>
                    </div>
                )}
            </form>
        </div>
    );
};