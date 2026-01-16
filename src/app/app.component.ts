import { Component } from '@angular/core';
import { Router, NavigationEnd, RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ChatListComponent } from './components/chat-list/chat-list.component';
import { ChatWindowComponent } from './components/chat-window/chat-window.component';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, ChatListComponent, ChatWindowComponent],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  title = 'ChatBot IA - WhatsApp Clone';
  showChatWindow = false;
  showNewChat = false;

  constructor(private router: Router) {
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        const url = event.url;
        console.log('URL actual:', url); 
        
        const chatMatch = url.match(/^\/chats\/(\d+)$/);
        this.showChatWindow = chatMatch !== null;
        
        this.showNewChat = url === '/nuevo';
        
        console.log('showChatWindow:', this.showChatWindow); 
        console.log('showNewChat:', this.showNewChat); 
      });
  }
} 