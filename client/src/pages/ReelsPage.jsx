import { useState } from 'react';
import ReelsFeed from '../components/custom/ReelsFeed';
import ReelUploader from '../components/custom/ReelUploader';
import { Button } from '../components/ui/button';
import { Dialog, DialogContent, DialogTrigger, DialogTitle } from '../components/ui/dialog';
import { Plus, Upload, Sparkles } from 'lucide-react';

export default function ReelsPage() {
    const [showUploadDialog, setShowUploadDialog] = useState(false);

    return (
        <div className="relative bg-black">
            <ReelsFeed />

            {/* Floating Upload Button */}
            <div className="fixed bottom-8 right-8 z-30">
                <Dialog open={showUploadDialog} onOpenChange={setShowUploadDialog}>
                    <DialogTrigger asChild>
                        <Button className="group relative h-12 w-12 rounded-full bg-gradient-to-r from-purple-500 via-pink-500 to-red-500 shadow-2xl hover:shadow-purple-500/25 border-0 transition-all duration-300 hover:scale-110">
                            <div className="absolute inset-0 rounded-full bg-gradient-to-r from-purple-600 via-pink-600 to-red-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                            <Plus className="h-8 w-8 text-white relative z-10 group-hover:rotate-90 transition-transform duration-300" />

                            {/* Animated ring */}
                            <div className="absolute inset-0 rounded-full border-2 border-white/30 animate-ping" />
                            <div className="absolute inset-2 rounded-full border border-white/20 animate-pulse" />
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-lg border-0 bg-gray-900/95 backdrop-blur-xl shadow-2xl">
                        <DialogTitle className="sr-only">Upload a reel</DialogTitle>
                        <ReelUploader onUploadSuccess={() => setShowUploadDialog(false)} />
                    </DialogContent>
                </Dialog>
            </div>

            {/* Top Navigation Overlay */}
            <div className="fixed top-0 left-0 right-0 z-40 bg-gradient-to-b from-black/60 to-transparent p-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                        <Sparkles className="h-6 w-6 text-white" />
                        <h1 className="text-xl font-bold text-white">Reels</h1>
                    </div>
                    <div className="flex items-center space-x-3">
                        <Button variant="ghost" size="sm" className="text-white hover:bg-white/10">
                            Following
                        </Button>
                        <Button variant="ghost" size="sm" className="text-white hover:bg-white/10 bg-white/20">
                            For You
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}
