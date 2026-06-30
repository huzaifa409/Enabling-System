import { io, Socket } from 'socket.io-client';

const SERVER_URL = 'http://192.168.0.154:3000'; 

class SocketService {
  private socket: Socket | null = null;

  connect(name: string): void {
    this.socket = io(SERVER_URL, {
      transports: ['websocket'],
      reconnection: true,
    });

    this.socket.on('connect', () => {
      console.log(' Socket connected:', this.socket?.id);
      this.socket?.emit('join', { name });
    });

    this.socket.on('disconnect', () => {
      console.log(' Socket disconnected');
    });
  }

  sendLocation(lat: number, lng: number, name: string): void {
    this.socket?.emit('send-location', { lat, lng, name });
  }

  onReceiveLocation(callback: (data: {
    socketId: string;
    name: string;
    lat: number;
    lng: number;
  }) => void): void {
    this.socket?.on('receive-location', callback);
  }

  onUserDisconnected(callback: (socketId: string) => void): void {
    this.socket?.on('user-disconnected', callback);
  }

  disconnect(): void {
    this.socket?.disconnect();
    this.socket = null;
  }
}

export default new SocketService();