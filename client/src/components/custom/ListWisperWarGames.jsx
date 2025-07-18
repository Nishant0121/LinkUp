// client/src/components/custom/ListWisperWarGames.jsx
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useNavigate } from 'react-router-dom';
import { Skeleton } from '@/components/ui/skeleton';
import { useWhisperWarRooms } from '../../hooks/useWhisperWarRooms';
import { Users, Crown, Shield, Swords, UserPlus, Lock } from 'lucide-react';

const ListWisperWarGames = () => {
    const navigate = useNavigate();
    const { waitingRooms, loading } = useWhisperWarRooms();

    function getRandomColor() {
        const h = Math.floor(Math.random() * 360);
        return `hsl(${h}, 100%, 50%)`;
    }

    if (loading) {
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(3)].map((_, i) => (
                    <Card key={i} className="overflow-hidden border-0 shadow-lg">
                        <div className="h-2 bg-gradient-to-r from-blue-500 to-purple-500"></div>
                        <CardHeader className="pb-4">
                            <Skeleton className="h-6 w-3/4" />
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-center space-x-3 mb-6">
                                {[...Array(4)].map((_, j) => (
                                    <Skeleton key={j} className="h-12 w-12 rounded-full" />
                                ))}
                            </div>
                            <Skeleton className="h-4 w-1/2 mb-4" />
                            <Skeleton className="h-12 w-full rounded-full" />
                        </CardContent>
                    </Card>
                ))}
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {waitingRooms.map((room, index) => (
                <Card key={room._id} className="group overflow-hidden border-0 shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 bg-white/80 backdrop-blur-sm">
                    {/* Gradient top border */}
                    <div className="h-2 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500"></div>

                    <CardHeader className="pb-4 relative">
                        <div className="absolute top-4 right-4 opacity-20 group-hover:opacity-40 transition-opacity">
                            <Swords className="h-6 w-6 text-purple-500" />
                        </div>
                        <CardTitle className="text-xl font-bold text-gray-800 flex items-center space-x-2">
                            <div className="p-2 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg">
                                <Shield className="h-5 w-5 text-white" />
                            </div>
                            <span>Whisper War Room</span>
                        </CardTitle>
                        <div className="flex items-center space-x-2 text-sm text-gray-500 mt-2">
                            <Users className="h-4 w-4" />
                            <span>Room #{room._id.slice(-4)}</span>
                        </div>
                    </CardHeader>

                    <CardContent className="space-y-6">
                        {/* Players Section */}
                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-semibold text-gray-700">Players in Room</span>
                                <span className="text-sm text-gray-500">{room.participantsCount}/4</span>
                            </div>

                            <div className="flex items-center space-x-3">
                                {room.participantsInfo.map((participant, index) => (
                                    <div key={index} className="relative group/avatar">
                                        <Avatar
                                            className="h-12 w-12 border-2 border-white shadow-lg ring-2 transition-all duration-300"
                                            style={{
                                                backgroundImage: `linear-gradient(to right, ${getRandomColor()}, ${getRandomColor()})`,
                                            }}
                                        >
                                            <AvatarImage src={participant.avatar} />
                                            <AvatarFallback className="bg-transparent text-white font-semibold">
                                                {participant.avatar}
                                            </AvatarFallback>
                                        </Avatar>

                                        {index === 0 && (
                                            <div className="absolute -top-1 -right-1 bg-yellow-400 rounded-full p-1">
                                                <Crown className="h-3 w-3 text-yellow-800" />
                                            </div>
                                        )}
                                    </div>
                                ))}

                                {[...Array(4 - room.participantsCount)].map((_, i) => (
                                    <Avatar key={`empty-${i}`} className="h-12 w-12 border-2 border-dashed border-gray-300 bg-gray-50 hover:border-blue-300 hover:bg-blue-50 transition-all duration-300">
                                        <AvatarFallback className="text-gray-400">
                                            <UserPlus className="h-5 w-5" />
                                        </AvatarFallback>
                                    </Avatar>
                                ))}
                            </div>
                        </div>

                        {/* Progress Bar */}
                        <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-600">Room Capacity</span>
                                <span className="font-medium text-gray-800">{room.participantsCount}/4</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                                <div
                                    className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all duration-500"
                                    style={{ width: `${(room.participantsCount / 4) * 100}%` }}
                                ></div>
                            </div>
                        </div>

                        {/* Action Button */}
                        <Button
                            onClick={() => navigate(`/app/wisper_war/${room._id}`)}
                            className={`w-full py-3 rounded-full font-semibold transition-all duration-300 transform hover:scale-105 ${room.participantsCount >= 4
                                ? 'bg-gray-100 text-gray-500 cursor-not-allowed hover:scale-100'
                                : 'bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white shadow-lg hover:shadow-xl'
                                }`}
                            disabled={room.participantsCount >= 4}
                        >
                            {room.participantsCount >= 4 ? (
                                <>
                                    <Lock className="h-4 w-4 mr-2" />
                                    Room Full
                                </>
                            ) : (
                                <>
                                    <UserPlus className="h-4 w-4 mr-2" />
                                    Join Room
                                </>
                            )}
                        </Button>
                    </CardContent>
                </Card>
            ))}

            {waitingRooms.length === 0 && (
                <div className="col-span-full">
                    <div className="text-center py-16">
                        <div className="mx-auto w-24 h-24 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center mb-6">
                            <Users className="h-12 w-12 text-blue-500" />
                        </div>
                        <h3 className="text-2xl font-bold text-gray-800 mb-2">No Active Rooms</h3>
                        <p className="text-lg text-gray-600 mb-8 max-w-md mx-auto">
                            Be the first to start a Whisper War! Create a new room and invite friends to join the battle.
                        </p>
                        <div className="inline-flex items-center space-x-2 text-blue-600 bg-blue-50 px-4 py-2 rounded-full">
                            <Swords className="h-4 w-4" />
                            <span className="text-sm font-medium">Ready for Battle</span>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ListWisperWarGames;