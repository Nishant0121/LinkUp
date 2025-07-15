import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertTriangle, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { fetchConfectionBoothRooms } from "../service/RoomService";

export default function ConfessionRooms() {
    const [rooms, setRooms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [newRoomId, setNewRoomId] = useState("");
    const [open, setOpen] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        async function fetchRooms() {
            try {
                const response = await fetchConfectionBoothRooms();
                setRooms(response.data);
                setLoading(false);
            } catch (error) {
                setError(error.message);
                setLoading(false);
            }
        }

        fetchRooms();
    }, []);

    const handleCreateRoom = () => {
        if (newRoomId.trim()) {
            setOpen(false);
            navigate(`/app/confession_room/${newRoomId}`);
        }
    };

    return (
        <div className="max-w-6xl mx-auto p-6 relative">
            <h1 className="text-4xl font-bold mb-8 text-center text-gray-900 dark:text-white">
                🎮 Confession Booth Rooms
            </h1>

            {loading && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[...Array(4)].map((_, i) => (
                        <Skeleton key={i} className="h-32 w-full rounded-lg" />
                    ))}
                </div>
            )}

            {error && (
                <div className="flex items-center bg-red-100 text-red-700 p-4 rounded-md mb-6">
                    <AlertTriangle className="w-5 h-5 mr-2" />
                    <span>{error}</span>
                </div>
            )}

            {!loading && !error && rooms.length === 0 && (
                <div className="text-gray-500 text-center">No rooms available.</div>
            )}

            {!loading && !error && rooms.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                    {rooms.map((room) => (
                        <Link key={room._id} to={`/app/confession_room/${room._id}`} className="block group">
                            <Card className="bg-white dark:bg-gray-900/70 border border-gray-200 dark:border-gray-700 transition-all hover:shadow-lg rounded-xl overflow-hidden">
                                <CardHeader className="pb-3">
                                    <CardTitle className="text-lg font-semibold text-purple-600 dark:text-purple-400">
                                        Room ID: {room._id}
                                    </CardTitle>
                                    <CardDescription className="text-sm text-gray-500 dark:text-gray-400">
                                        Created on {new Date(room.createdAt).toLocaleDateString()}
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="text-sm text-gray-700 dark:text-gray-300 space-y-1">
                                    <p>
                                        👥 <strong>Participants:</strong> {room.participants.length}
                                    </p>
                                    <p>
                                        🏷️ <strong>Type:</strong>{" "}
                                        {room.roomType.replace("_", " ")}
                                    </p>
                                </CardContent>
                            </Card>
                        </Link>
                    ))}
                </div>
            )}

            {/* Floating Create Button + Modal */}
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogTrigger asChild>
                    <Button
                        variant="default"
                        className="fixed bottom-6 right-6 z-50 bg-gradient-to-br from-purple-600 to-pink-600 text-white shadow-lg hover:shadow-xl hover:scale-105 transition-all"
                    >
                        <Plus className="mr-2" size={16} />
                        Create Room
                    </Button>
                </DialogTrigger>

                <DialogContent className="sm:max-w-sm border border-purple-300 shadow-xl rounded-xl">
                    <DialogHeader>
                        <DialogTitle className="text-xl font-semibold text-purple-700">
                            Create a New Room
                        </DialogTitle>
                    </DialogHeader>
                    <div className="flex flex-col gap-4 mt-4">
                        <Input
                            placeholder="Enter Room ID (e.g., secret123)"
                            value={newRoomId}
                            onChange={(e) => setNewRoomId(e.target.value)}
                            className="rounded-lg focus-visible:ring-purple-500"
                        />
                        <Button
                            onClick={handleCreateRoom}
                            className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold rounded-lg"
                        >
                            🚪 Enter Room
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}
