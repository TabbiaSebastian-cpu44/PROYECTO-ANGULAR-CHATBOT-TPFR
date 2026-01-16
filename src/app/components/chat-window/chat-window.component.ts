// src/app/components/chat-window/chat-window.component.ts
import { Component, computed, effect, signal, ViewChild, ElementRef, OnInit, OnDestroy, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, NavigationEnd } from '@angular/router';
import { FormControl, ReactiveFormsModule, FormsModule, Validators } from '@angular/forms';
import { ChatService } from '../../services/chat.service';
import { Chat } from '../../models/chat.model';
import { Message } from '../../models/message.model';
import { MessageBubbleComponent } from '../message-bubble/message-bubble.component';
import { Subscription } from 'rxjs';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-chat-window',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, MessageBubbleComponent],
  templateUrl: './chat-window.component.html',
  styleUrls: ['./chat-window.component.css']
})
export class ChatWindowComponent implements OnInit, OnDestroy {
  @ViewChild('messagesContainer') messagesContainer!: ElementRef;
  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;

  chatId = signal<string>('');
  showMenu = false;
  showEmojiPicker = false;
  showAttachMenu = false;
  isRecording = false;
  isMuted = false;
  searchMode = false;
  searchQuery = '';
  
  currentChat = computed<Chat | undefined>(() => {
    const id = this.chatId();
    const chat = this.chatService.getChatById(id);
    return chat;
  });

  messages = computed<Message[]>(() => {
    const id = this.chatId();
    const msgs = this.chatService.getMessagesByChatId(id);
    return msgs;
  });

  messageControl = new FormControl('', [
    Validators.required,
    Validators.minLength(1),
    Validators.maxLength(1000)
  ]);

  private routerSub?: Subscription;

  // Emojis comunes
  emojis = ['😊', '😂', '❤️', '👍', '🎉', '🔥', '✨', '💯', '🙌', '👏', '😍', '🥰', '😘', '💪', '🎯', '⚡', '🌟', '💡', '🚀', '🎈'];

  constructor(
    private router: Router,
    public chatService: ChatService
  ) {
    effect(() => {
      this.messages();
      setTimeout(() => this.scrollToBottom(), 100);
    });
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    const target = event.target as HTMLElement;
    if (!target.closest('.menu-btn') && !target.closest('.menu-dropdown')) {
      this.showMenu = false;
    }
    if (!target.closest('.emoji-btn') && !target.closest('.emoji-picker')) {
      this.showEmojiPicker = false;
    }
    if (!target.closest('.attach-btn') && !target.closest('.attach-menu')) {
      this.showAttachMenu = false;
    }
  }

  ngOnInit(): void {
    const currentUrl = this.router.url;
    this.extractChatIdFromUrl(currentUrl);

    this.routerSub = this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: NavigationEnd) => {
        this.extractChatIdFromUrl(event.url);
      });
  }

  private extractChatIdFromUrl(url: string): void {
    const match = url.match(/\/chats\/(\d+)/);
    if (match && match[1]) {
      const id = match[1];
      this.chatId.set(id);
    }
  }

  ngOnDestroy(): void {
    if (this.routerSub) {
      this.routerSub.unsubscribe();
    }
  }

  // Funcionalidad del menú principal
  toggleMenu(event: Event): void {
    event.stopPropagation();
    this.showMenu = !this.showMenu;
    this.showEmojiPicker = false;
    this.showAttachMenu = false;
  }

  onMenuAction(action: string): void {
    this.showMenu = false;
    const chatName = this.currentChat()?.name || 'este contacto';
    
    switch(action) {
      case 'info':
        this.showContactInfo();
        break;
      case 'media':
        this.showMediaGallery();
        break;
      case 'search':
        this.toggleSearchMode();
        break;
      case 'mute':
        this.toggleMute();
        break;
      case 'wallpaper':
        this.changeWallpaper();
        break;
      case 'clear':
        this.clearChat();
        break;
    }
  }

  showContactInfo(): void {
    const chat = this.currentChat();
    alert(`📋 Información del contacto\n\nNombre: ${chat?.name}\nEstado: ${chat?.status}\nÚltima conexión: ${chat?.lastMessageTime ? new Date(chat.lastMessageTime).toLocaleString() : 'Ahora'}`);
  }

  showMediaGallery(): void {
    alert('🖼️ Galería de Medios\n\nAquí se mostrarían todas las fotos, videos y archivos compartidos en este chat.');
  }

  toggleSearchMode(): void {
    this.searchMode = !this.searchMode;
    if (this.searchMode) {
      setTimeout(() => {
        const searchInput = document.querySelector('.search-input-chat') as HTMLInputElement;
        searchInput?.focus();
      }, 100);
    } else {
      this.searchQuery = '';
    }
  }

  onSearchInChat(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchQuery = input.value;
    // Aquí puedes implementar la lógica de búsqueda
    console.log('Buscando:', this.searchQuery);
  }

  toggleMute(): void {
    this.isMuted = !this.isMuted;
    const status = this.isMuted ? 'silenciadas' : 'activadas';
    alert(`🔕 Notificaciones ${status}\n\nLas notificaciones de este chat han sido ${status}.`);
  }

  changeWallpaper(): void {
    alert('🎨 Cambiar Fondo de Pantalla\n\nAquí podrías seleccionar un nuevo fondo para este chat:\n- Fondos predeterminados\n- Color sólido\n- Subir imagen personalizada');
  }

  clearChat(): void {
    if (confirm('🗑️ ¿Vaciar chat?\n\n¿Estás seguro de que quieres eliminar todos los mensajes de este chat? Esta acción no se puede deshacer.')) {
      this.chatService.clearChatMessages(this.chatId());
      alert('✅ Chat vaciado correctamente');
    }
  }

  // Funcionalidad de videollamada
  startVideoCall(): void {
    const chatName = this.currentChat()?.name;
    alert(`📹 Videollamada\n\nIniciando videollamada con ${chatName}...`);
  }

  // Funcionalidad de llamada de voz
  startVoiceCall(): void {
    const chatName = this.currentChat()?.name;
    alert(`📞 Llamada de Voz\n\nLlamando a ${chatName}...`);
  }

  // Funcionalidad de búsqueda en el chat (desde header)
  startSearch(): void {
    this.toggleSearchMode();
  }

  // Funcionalidad del picker de emoji
  toggleEmojiPicker(event: Event): void {
    event.stopPropagation();
    this.showEmojiPicker = !this.showEmojiPicker;
    this.showMenu = false;
    this.showAttachMenu = false;
  }

  insertEmoji(emoji: string): void {
    const currentValue = this.messageControl.value || '';
    this.messageControl.setValue(currentValue + emoji);
    this.showEmojiPicker = false;
  }

  // Funcionalidad de adjuntar archivos
  toggleAttachMenu(event: Event): void {
    event.stopPropagation();
    this.showAttachMenu = !this.showAttachMenu;
    this.showMenu = false;
    this.showEmojiPicker = false;
  }

  onAttachAction(action: string): void {
    this.showAttachMenu = false;
    
    switch(action) {
      case 'photo':
        this.attachPhoto();
        break;
      case 'camera':
        this.openCamera();
        break;
      case 'document':
        this.attachDocument();
        break;
      case 'contact':
        this.shareContact();
        break;
      case 'location':
        this.shareLocation();
        break;
    }
  }

  attachPhoto(): void {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e: any) => {
      const file = e.target.files[0];
      if (file) {
        alert(`📷 Foto seleccionada: ${file.name}\n\nEn una implementación completa, aquí se subiría la imagen al servidor.`);
      }
    };
    input.click();
  }

  openCamera(): void {
    alert('📸 Cámara\n\nAquí se abriría la cámara para tomar una foto o video.');
  }

  attachDocument(): void {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.pdf,.doc,.docx,.txt,.xlsx,.pptx';
    input.onchange = (e: any) => {
      const file = e.target.files[0];
      if (file) {
        alert(`📄 Documento seleccionado: ${file.name}\n\nEn una implementación completa, aquí se subiría el archivo al servidor.`);
      }
    };
    input.click();
  }

  shareContact(): void {
    alert('👤 Compartir Contacto\n\nAquí podrías seleccionar un contacto de tu agenda para compartir.');
  }

  shareLocation(): void {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          alert(`📍 Ubicación\n\nLatitud: ${position.coords.latitude}\nLongitud: ${position.coords.longitude}\n\nEn una implementación completa, se compartiría tu ubicación actual.`);
        },
        (error) => {
          alert('❌ No se pudo obtener tu ubicación. Por favor, habilita los permisos de ubicación.');
        }
      );
    } else {
      alert('❌ Tu navegador no soporta geolocalización.');
    }
  }

  // Funcionalidad de mensaje de voz
  toggleVoiceRecording(): void {
    this.isRecording = !this.isRecording;
    
    if (this.isRecording) {
      alert('🎤 Grabando mensaje de voz...\n\nMantén presionado para grabar. Suelta para enviar.');
      // Aquí implementarías la grabación real usando la API de MediaRecorder
    } else {
      alert('✅ Mensaje de voz enviado');
    }
  }

  // Funcionalidad de enviar mensaje
  sendMessage(): void {
    if (this.messageControl.valid && this.messageControl.value?.trim()) {
      const content = this.messageControl.value.trim();
      this.chatService.sendMessage(this.chatId(), content);
      this.messageControl.reset();
    }
  }

  onKeyPress(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.sendMessage();
    }
  }

  scrollToBottom(): void {
    if (this.messagesContainer) {
      const element = this.messagesContainer.nativeElement;
      element.scrollTop = element.scrollHeight;
    }
  }

  goBack(): void {
    this.router.navigate(['/chats']);
  }
}