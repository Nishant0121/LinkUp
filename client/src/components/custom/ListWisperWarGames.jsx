// client/src/components/custom/ListWisperWarGames.jsx
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useNavigate } from 'react-router-dom';
import { Skeleton } from '@/components/ui/skeleton';
import { useWhisperWarRooms } from '../../hooks/useWhisperWarRooms';

const ListWisperWarGames = () => {
    const navigate = useNavigate();
    const { waitingRooms, loading } = useWhisperWarRooms();

    if (loading) {
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[...Array(3)].map((_, i) => (
                    <Card key={i}>
                        <CardHeader>
                            <Skeleton className="h-6 w-3/4" />
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-center space-x-4 mb-4">
                                {[...Array(4)].map((_, j) => (
                                    <Skeleton key={j} className="h-10 w-10 rounded-full" />
                                ))}
                            </div>
                            <Skeleton className="h-10 w-full" />
                        </CardContent>
                    </Card>
                ))}
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {waitingRooms.map((room) => (
                <Card key={room._id}>
                    <CardHeader>
                        <CardTitle>Whisper War Room</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center space-x-4 mb-4">
                            {room.participantsInfo.map((participant, index) => (
                                <Avatar key={index}>
                                    <AvatarImage src={participant.avatar} />
                                    <AvatarFallback>
                                        {participant.username.charAt(0).toUpperCase()}
                                    </AvatarFallback>
                                </Avatar>
                            ))}
                            {[...Array(4 - room.participantsCount)].map((_, i) => (
                                <Avatar key={`empty-${i}`}>
                                    <AvatarFallback>+</AvatarFallback>
                                </Avatar>
                            ))}
                        </div>
                        <div className="mb-2">
                            <span className="font-semibold">Players: </span>
                            {room.participantsCount}/4
                        </div>
                        <Button
                            onClick={() => navigate(`/app/wisper_war/${room._id}`)}
                            className="w-full"
                            disabled={room.participantsCount >= 4}
                        >
                            {room.participantsCount >= 4 ? 'Room Full' : 'Join Room'}
                        </Button>
                    </CardContent>
                </Card>
            ))}
            {waitingRooms.length === 0 && (
                <div className="col-span-full text-center py-8">
                    <p className="text-lg text-muted-foreground">
                        No waiting rooms available. Create a new game!
                    </p>
                </div>
            )}
        </div>
    );
};

export default ListWisperWarGames;