import React, { useState } from "react"
import { X, Upload, Tag, Image as ImageIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { uploadOutfit } from "../../service/RateOutfit"

const OutfitUploader = ({ userId, isOpen, onClose }) => {
    const [description, setDescription] = useState("")
    const [tags, setTags] = useState("")
    const [images, setImages] = useState([])
    const [previews, setPreviews] = useState([])
    const [isUploading, setIsUploading] = useState(false)

    const handleImageChange = (e) => {
        const files = [...e.target.files]
        setImages(files)

        // Create previews
        const previewUrls = files.map(file => URL.createObjectURL(file))
        setPreviews(previewUrls)
    }

    const removeImage = (index) => {
        const newImages = images.filter((_, i) => i !== index)
        const newPreviews = previews.filter((_, i) => i !== index)
        setImages(newImages)
        setPreviews(newPreviews)

        // Revoke URL to prevent memory leaks
        URL.revokeObjectURL(previews[index])
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setIsUploading(true)

        const formData = new FormData()
        formData.append("userId", userId)
        formData.append("description", description)
        formData.append("tags", tags)
        for (let img of images) {
            formData.append("images", img)
        }

        try {
            await uploadOutfit(formData)
            setDescription("")
            setTags("")
            setImages([])
            setPreviews([])
            onClose()
            // Success notification could be added here
        } catch (err) {
            console.error(err)
            // Error notification could be added here
        } finally {
            setIsUploading(false)
        }
    }

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle className="text-2xl font-semibold text-center bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                        Share Your Outfit
                    </DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Description */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                            <Tag className="w-4 h-4" />
                            Description
                        </label>
                        <Textarea
                            placeholder="Tell us about your outfit..."
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            required
                            className="resize-none"
                            rows={3}
                        />
                    </div>

                    {/* Tags */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-700">
                            Tags (comma separated)
                        </label>
                        <Input
                            placeholder="casual, summer, trendy..."
                            value={tags}
                            onChange={(e) => setTags(e.target.value)}
                        />
                    </div>

                    {/* Image Upload */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                            <ImageIcon className="w-4 h-4" />
                            Photos
                        </label>
                        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-purple-400 transition-colors">
                            <input
                                type="file"
                                multiple
                                accept="image/*"
                                onChange={handleImageChange}
                                required
                                className="hidden"
                                id="image-upload"
                            />
                            <label htmlFor="image-upload" className="cursor-pointer">
                                <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                                <p className="text-sm text-gray-600">Click to upload images</p>
                                <p className="text-xs text-gray-400">PNG, JPG up to 10MB each</p>
                            </label>
                        </div>
                    </div>

                    {/* Image Previews */}
                    {previews.length > 0 && (
                        <div className="grid grid-cols-2 gap-4">
                            {previews.map((preview, index) => (
                                <div key={index} className="relative group">
                                    <img
                                        src={preview}
                                        alt={`Preview ${index + 1}`}
                                        className="w-full h-32 object-cover rounded-lg"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => removeImage(index)}
                                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                                    >
                                        <X className="w-4 h-4" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Submit Button */}
                    <Button
                        type="submit"
                        disabled={isUploading}
                        className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white py-2 rounded-lg transition-all duration-200"
                    >
                        {isUploading ? "Uploading..." : "Share Outfit"}
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    )
}

export default OutfitUploader
