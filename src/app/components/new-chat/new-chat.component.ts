import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ChatService } from '../../services/chat.service';

@Component({
  selector: 'app-new-chat',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './new-chat.component.html',
  styleUrls: ['./new-chat.component.css']
})
export class NewChatComponent {
  newChatForm: FormGroup;
  avatarOptions = ['🤖', '🧠', '💡', '🎯', '🚀', '⚡', '🔥', '💫', '🌟', '✨'];

  constructor(
    private fb: FormBuilder,
    private chatService: ChatService,
    private router: Router
  ) {
    this.newChatForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
      avatar: ['🤖', Validators.required]
    });
  }

  selectAvatar(avatar: string): void {
    this.newChatForm.patchValue({ avatar });
  }

  onSubmit(): void {
    if (this.newChatForm.valid) {
      const { name, avatar } = this.newChatForm.value;
      const newChat = this.chatService.createChat(name, avatar);
      this.router.navigate(['/chats', newChat.id]);
    }
  }

  goBack(): void {
    this.router.navigate(['/chats']);
  }

  get nameControl() {
    return this.newChatForm.get('name');
  }

  get avatarControl() {
    return this.newChatForm.get('avatar');
  }
}