export interface Chat {
  id: string;
  name: string;
  avatar: string;
  avatarType?: 'user' | 'bot' | 'group'; 
  status: 'online' | 'offline' | 'typing';
  lastMessage?: string;
  lastMessageTime?: Date;
  unreadCount?: number;
}