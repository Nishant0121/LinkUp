import { Button } from "../../ui/button";
import { Card } from "../../ui/card";
import { PhoneOff, Mic, MicOff, Video, VideoOff, Users } from "lucide-react";
import { useState, useEffect } from "react";

export const VideoCallScreen = ({ onEndCall, localVideoRef, remoteVideoRef }) => {
    const [isMuted, setIsMuted] = useState(false);
    const [isVideoOff, setIsVideoOff] = useState(false);
    const [hasRemoteStream, setHasRemoteStream] = useState(false);
    const [hasLocalStream, setHasLocalStream] = useState(false);

    useEffect(() => {
        const checkStreams = () => {
            setHasLocalStream(!!localVideoRef?.current?.srcObject);
            setHasRemoteStream(!!remoteVideoRef?.current?.srcObject);
        };

        checkStreams();
        const interval = setInterval(checkStreams, 500);
        return () => clearInterval(interval);
    }, [localVideoRef, remoteVideoRef]);

    const toggleMute = () => {
        if (localVideoRef.current?.srcObject) {
            const audioTracks = localVideoRef.current.srcObject.getAudioTracks();
            audioTracks.forEach(track => {
                track.enabled = !track.enabled;
            });
            setIsMuted(!isMuted);
        }
    };

    const toggleVideo = () => {
        if (localVideoRef.current?.srcObject) {
            const videoTracks = localVideoRef.current.srcObject.getVideoTracks();
            videoTracks.forEach(track => {
                track.enabled = !track.enabled;
            });
            setIsVideoOff(!isVideoOff);
        }
    };

    return (
        <div className="w-full max-w-6xl mx-auto">
            <Card className="bg-black/20 backdrop-blur-lg border-0 shadow-2xl overflow-hidden">
                {/* Header */}
                <div className="bg-gradient-to-r from-green-600 to-blue-600 p-4">
                    <div className="flex justify-between items-center">
                        <div className="flex items-center space-x-3">
                            <div className="p-2 bg-white/20 rounded-full">
                                <Video className="w-5 h-5 text-white" />
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-white">Video Call</h2>
                                <p className="text-white/80 text-sm flex items-center">
                                    <span className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></span>
                                    Connected
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center space-x-2">
                            <div className="flex items-center space-x-1 bg-white/20 rounded-full px-3 py-1">
                                <Users className="w-4 h-4 text-white" />
                                <span className="text-white text-sm">2</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Video Container */}
                <div className="relative bg-black lg:aspect-video flex flex-col lg:block h-[80vh] lg:h-auto">
                    {/* Remote Video */}
                    <video
                        ref={remoteVideoRef}
                        autoPlay
                        playsInline
                        className="w-full max-h-[80vh] lg:h-full lg:object-cover object-cover"
                        onLoadedMetadata={() => setHasRemoteStream(true)}
                        onError={(e) => console.error("Remote video error:", e)}
                    />

                    {/* Remote Placeholder */}
                    {!hasRemoteStream && (
                        <div className="absolute top-0 left-0 w-full h-1/2 lg:h-full flex items-center justify-center bg-gradient-to-br from-gray-800 to-gray-900 z-10">
                            <div className="text-center text-white/60">
                                <Users className="w-16 h-16 mx-auto mb-4" />
                                <p className="text-lg">Waiting for connection...</p>
                                <p className="text-sm">Your new friend will appear here</p>
                                <div className="mt-4 flex items-center justify-center space-x-2">
                                    <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"></div>
                                    <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce delay-100"></div>
                                    <div className="w-2 h-2 bg-pink-400 rounded-full animate-bounce delay-200"></div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Local Video */}
                    <div className="relative w-full h-1/2 lg:w-48 lg:h-36 lg:absolute lg:bottom-4 lg:right-4 bg-black rounded-none lg:rounded-lg overflow-hidden shadow-2xl border-2 border-white/20 z-20">
                        <video
                            ref={localVideoRef}
                            autoPlay
                            playsInline
                            muted
                            className="w-full h-full object-cover"
                            onLoadedMetadata={() => setHasLocalStream(true)}
                            onError={(e) => console.error("Local video error:", e)}
                        />

                        {/* Local Placeholder */}
                        {!hasLocalStream && (
                            <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-purple-800 to-pink-800 z-10">
                                <div className="text-center text-white/60">
                                    <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-2">
                                        <Users className="w-6 h-6" />
                                    </div>
                                    <p className="text-xs">You</p>
                                </div>
                            </div>
                        )}

                        {/* Status Icons */}
                        <div className="absolute top-2 left-2 flex space-x-1 z-20">
                            {isMuted && (
                                <div className="p-1 bg-red-500 rounded-full">
                                    <MicOff className="w-3 h-3 text-white" />
                                </div>
                            )}
                            {isVideoOff && (
                                <div className="p-1 bg-red-500 rounded-full">
                                    <VideoOff className="w-3 h-3 text-white" />
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Connection Status - desktop only */}
                    <div className="hidden lg:flex absolute top-4 left-4 bg-black/50 backdrop-blur-sm rounded-full px-3 py-1">
                        <div className="flex items-center space-x-2">
                            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                            <span className="text-white text-sm">HD Quality</span>
                        </div>
                    </div>
                </div>

                {/* Controls */}
                <div className="bg-black/30 backdrop-blur-sm p-6">
                    <div className="flex justify-center items-center space-x-4">
                        {/* Mute Button */}
                        <Button
                            onClick={toggleMute}
                            className={`p-4 rounded-full shadow-lg transition-all duration-200 ${isMuted
                                ? "bg-red-500 hover:bg-red-600"
                                : "bg-white/20 hover:bg-white/30 border border-white/30"
                                }`}
                        >
                            {isMuted ? (
                                <MicOff className="w-6 h-6 text-white" />
                            ) : (
                                <Mic className="w-6 h-6 text-white" />
                            )}
                        </Button>

                        {/* Video Toggle */}
                        <Button
                            onClick={toggleVideo}
                            className={`p-4 rounded-full shadow-lg transition-all duration-200 ${isVideoOff
                                ? "bg-red-500 hover:bg-red-600"
                                : "bg-white/20 hover:bg-white/30 border border-white/30"
                                }`}
                        >
                            {isVideoOff ? (
                                <VideoOff className="w-6 h-6 text-white" />
                            ) : (
                                <Video className="w-6 h-6 text-white" />
                            )}
                        </Button>

                        {/* End Call */}
                        <Button
                            onClick={onEndCall}
                            className="p-4 rounded-full bg-red-500 hover:bg-red-600 shadow-lg transform hover:scale-110 transition-all duration-200"
                        >
                            <PhoneOff className="w-6 h-6 text-white" />
                        </Button>
                    </div>

                    <div className="text-center mt-4 space-y-1">
                        <p className="text-white/80 text-sm">
                            🎉 Congratulations! You've connected with your chat buddy
                        </p>
                        <p className="text-white/60 text-xs">
                            Remember to be respectful and kind during your video call
                        </p>
                    </div>
                </div>
            </Card>
        </div>
    );
};
