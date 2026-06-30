import React, { createContext, useContext, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { io } from 'socket.io-client';
import { API_URL } from '../api';

const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const { accessToken, user } = useSelector((state) => state.auth);
  const [socket, setSocket] = useState(null);
  const [liveNotifications, setLiveNotifications] = useState([]);

  useEffect(() => {
    if (!accessToken || !user) {
      if (socket) {
        socket.disconnect();
        setSocket(null);
      }
      return;
    }

    // Connect to host port 5001 (baseURL parent is http://localhost:5001/api, socket runs on http://localhost:5001)
    const socketHost = API_URL.replace('/api', '');
    const newSocket = io(socketHost, {
      auth: {
        token: accessToken,
      },
    });

    newSocket.on('connect', () => {
      console.log('Socket connected successfully');
    });

    newSocket.on('notification', (notification) => {
      console.log('New live notification received:', notification);
      setLiveNotifications((prev) => [notification, ...prev]);
    });

    newSocket.on('disconnect', () => {
      console.log('Socket disconnected');
    });

    newSocket.on('connect_error', (err) => {
      console.error('Socket connection error:', err.message);
    });

    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
    };
  }, [accessToken, user]);

  const clearLiveNotifications = () => {
    setLiveNotifications([]);
  };

  return (
    <SocketContext.Provider value={{ socket, liveNotifications, clearLiveNotifications }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  return useContext(SocketContext);
};
