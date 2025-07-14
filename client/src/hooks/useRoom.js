import { useEffect } from "react";
import { useSocket } from "../context/SocketContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";

export const useRoom = () => {
  const { socket, isConnected } = useSocket();
  const { user } = useAuth();

  const joinRoom = (roomId, callback) => {
    if (!isConnected || !user) {
      console.log("Delaying joinRoom - waiting for connection");
      return;
    }

    console.log(`[useRoom] Joining room ${roomId} as user ${user._id}`);
    socket.emit("join_room", { roomId, userId: user._id });

    if (callback) {
      const listener = (data) => {
        console.log(
          `[useRoom] Room joined: ${data.roomId} with user ${data.userId}`
        );
        callback(data);
        socket.off("room_joined", listener); // Clean up after firing
      };
      socket.on("room_joined", listener);
    }
  };

  // Similar updates for leaveRoom and other functions
  const leaveRoom = (roomId, callback) => {
    if (!isConnected || !user) return;

    console.log(`[useRoom] Leaving room ${roomId} as user ${user._id}`);
    socket.emit("leave_room", { roomId, userId: user._id });

    if (callback) {
      const listener = (data) => {
        console.log(
          `[useRoom] Room left: ${data.roomId} with user ${data.userId}`
        );
        callback(data);
        socket.off("room_left", listener);
      };
      socket.on("room_left", listener);
    }
  };

  const onUserJoined = (callback) => {
    if (!socket) return () => {};

    const listener = (data) => {
      console.log(
        `[useRoom] User joined: ${data.userId} in room ${data.roomId}`
      );
      callback(data);
    };

    socket.on("user_joined", listener);

    // Return cleanup function
    return () => {
      socket.off("user_joined", listener);
    };
  };
  const onUserLeft = (callback) => {
    if (!socket) return () => {};

    const listener = (data) => {
      console.log(`[useRoom] User left: ${data.userId} in room ${data.roomId}`);
      callback(data);
    };

    socket.on("user_left", listener);

    // Return cleanup function
    return () => {
      socket.off("user_left", listener);
    };
  };

  const onError = (callback) => {
    if (socket) {
      socket.on("error", (data) => {
        console.log(`[useRoom] Error: ${data.message}`);
        callback(data);
      });
    }
  };

  // Cleanup listeners when component unmounts
  useEffect(() => {
    return () => {
      if (socket) {
        socket.off("room_joined");
        socket.off("room_left");
        socket.off("user_joined");
        socket.off("user_left");
        socket.off("error");
      }
    };
  }, [socket]);

  return {
    joinRoom,
    leaveRoom,
    onUserJoined,
    onUserLeft,
    onError,
  };
};
