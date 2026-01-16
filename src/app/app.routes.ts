import { Routes } from '@angular/router';
import { NewChatComponent } from './components/new-chat/new-chat.component';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'chats',
    pathMatch: 'full'
  },
  {
    path: 'chats',
    children: []
  },
  {
    path: 'chats/:id',
    children: []
  },
  {
    path: 'nuevo',
    component: NewChatComponent
  },
  {
    path: '**',
    redirectTo: 'chats'
  }
];