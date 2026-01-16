import { Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ChatService } from '../../services/chat.service';
import { TimeFormatPipe } from '../../pipes/time-format.pipe';

@Component({
  selector: 'app-chat-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, TimeFormatPipe],
  templateUrl: './chat-list.component.html',
  styleUrls: ['./chat-list.component.css']
})
export class ChatListComponent {
  searchQuery = signal('');
  
  filteredChats = computed(() => {
    const query = this.searchQuery();
    return this.chatService.searchChats(query);
  });

  constructor(
    public chatService: ChatService,
    private router: Router
  ) {}

  onSearchChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchQuery.set(input.value);
  }

  navigateToNewChat(): void {
    this.router.navigate(['/nuevo']);
  }

  getStatusText(status: string, lastMessageTime?: Date): string {
    if (status === 'online') return 'En línea';
    if (status === 'typing') return 'Escribiendo...';
    if (lastMessageTime) {
      return `Últ. vez ${new TimeFormatPipe().transform(lastMessageTime)}`;
    }
    return 'Desconectado';
  }
}