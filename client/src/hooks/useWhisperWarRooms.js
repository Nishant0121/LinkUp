import { useEffect, useState } from "react";
import { useSocket } from "../context/SocketContext";

export const useWhisperWarRooms = () => {
  const [waitingRooms, setWaitingRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const { socket } = useSocket();

  useEffect(() => {
    if (!socket) return;

    const handleWaitingRoomsUpdate = (rooms) => {
      // Filter out any undefined or invalid rooms
      const validRooms = rooms.filter(
        (room) => room && room._id && room.participantsCount !== undefined
      );
      setWaitingRooms(validRooms);
      setLoading(false);
    };

    // Request initial rooms and set up refresh interval
    const fetchRooms = () => {
      socket.emit("whisperwar_request_waiting_rooms");
    };

    fetchRooms();
    const interval = setInterval(fetchRooms, 5000); // Refresh every 5 seconds

    // Listen for updates
    socket.on("whisperwar_waiting_rooms_update", handleWaitingRoomsUpdate);

    return () => {
      clearInterval(interval);
      socket.off("whisperwar_waiting_rooms_update", handleWaitingRoomsUpdate);
    };
  }, [socket]);

  return { waitingRooms, loading };
};
