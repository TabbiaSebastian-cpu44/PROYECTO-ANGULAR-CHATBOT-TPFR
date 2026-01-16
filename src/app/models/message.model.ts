export interface Message {
  id: string;
  chatId: string;
  content: string;
  timestamp: Date;
  sender: 'user' | 'bot';
  status?: 'sending' | 'sent' | 'delivered' | 'read';
}