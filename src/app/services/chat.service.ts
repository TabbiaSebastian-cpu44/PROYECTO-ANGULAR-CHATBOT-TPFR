import { Injectable, signal } from '@angular/core';
import { Chat } from '../models/chat.model';
import { Message } from '../models/message.model';

@Injectable({
  providedIn: 'root'
})
export class ChatService {
  private chatsSignal = signal<Chat[]>([]);
  private messagesSignal = signal<Message[]>([]);
  
  chats = this.chatsSignal.asReadonly();
  messages = this.messagesSignal.asReadonly();

  constructor() {
    this.loadFromLocalStorage();
  }

  private loadFromLocalStorage(): void {
    try {
      const savedChats = localStorage.getItem('whatsapp_chats');
      const savedMessages = localStorage.getItem('whatsapp_messages');

      if (savedChats && savedMessages) {
        const chats: Chat[] = JSON.parse(savedChats);
        const messages: Message[] = JSON.parse(savedMessages);
        
        chats.forEach(chat => {
          if (chat.lastMessageTime) {
            chat.lastMessageTime = new Date(chat.lastMessageTime);
          }
        });
        
        messages.forEach(msg => {
          if (msg.timestamp) {
            msg.timestamp = new Date(msg.timestamp);
          }
        });

        this.chatsSignal.set(chats);
        this.messagesSignal.set(messages);
        console.log('✅ Datos cargados desde localStorage:', chats.length, 'chats,', messages.length, 'mensajes');
      } else {
        this.initializeDefaultChats();
      }
    } catch (error) {
      console.error('❌ Error al cargar datos de localStorage:', error);
      this.initializeDefaultChats();
    }
  }

  private saveToLocalStorage(): void {
    try {
      localStorage.setItem('whatsapp_chats', JSON.stringify(this.chats()));
      localStorage.setItem('whatsapp_messages', JSON.stringify(this.messages()));
      console.log('💾 Datos guardados en localStorage');
    } catch (error) {
      console.error('❌ Error al guardar en localStorage:', error);
    }
  }

  private initializeDefaultChats(): void {
    const defaultChats: Chat[] = [
      {
        id: '1',
        name: 'Asistente IA',
        avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Felix&backgroundColor=00a884',
        avatarType: 'bot',
        status: 'online',
        lastMessage: '¡Hola! ¿En qué puedo ayudarte?',
        lastMessageTime: new Date(),
        unreadCount: 0
      },
      {
        id: '2',
        name: 'Mauricio Jefe',
        avatar: 'https://i.pravatar.cc/150?img=12',
        avatarType: 'bot',
        status: 'online',
        lastMessage: 'Che gurí, ¿qué hacés? Decime qué necesitás.',
        lastMessageTime: new Date(Date.now() - 3600000),
        unreadCount: 0
      }
    ];

    this.chatsSignal.set(defaultChats);

    // Mensajes iniciales para cada chat
    const initialMessages: Message[] = [
      {
        id: 'm1',
        chatId: '1',
        content: '¡Hola! Soy tu Asistente IA. Estoy aquí para ayudarte con lo que necesites. ¿En qué puedo asistirte hoy?',
        timestamp: new Date(),
        sender: 'bot',
        status: 'read'
      },
      {
        id: 'm2',
        chatId: '2',
        content: 'Che gurí, ¿qué hacés? Soy Mauricio, el jefe acá en Posadas. Decime nomás en qué puedo ayudarte.',
        timestamp: new Date(Date.now() - 3600000),
        sender: 'bot',
        status: 'read'
      }
    ];

    this.messagesSignal.set(initialMessages);
    this.saveToLocalStorage();
    console.log('✅ Chats y mensajes inicializados:', defaultChats.length, 'chats,', initialMessages.length, 'mensajes');
  }

  getChatById(id: string): Chat | undefined {
    return this.chats().find(chat => chat.id === id);
  }

  getMessagesByChatId(chatId: string): Message[] {
    return this.messages().filter(msg => msg.chatId === chatId);
  }

  createChat(name: string, avatar: string): Chat {
    const newChatId = Date.now().toString();
    const newChat: Chat = {
      id: newChatId,
      name,
      avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=' + name + '&backgroundColor=00a884',
      avatarType: 'bot',
      status: 'online',
      lastMessage: '',
      lastMessageTime: new Date(),
      unreadCount: 0
    };

    this.chatsSignal.update(chats => [...chats, newChat]);
    
    // Agregar mensaje de bienvenida inicial
    const welcomeMessage: Message = {
      id: 'welcome-' + newChatId,
      chatId: newChatId,
      content: `¡Hola! Soy ${name}. Estoy aquí para ayudarte con lo que necesites. ¿En qué puedo asistirte?`,
      timestamp: new Date(),
      sender: 'bot',
      status: 'read'
    };
    
    this.messagesSignal.update(messages => [...messages, welcomeMessage]);
    this.saveToLocalStorage();
    
    return newChat;
  }

  sendMessage(chatId: string, content: string): Message {
    const newMessage: Message = {
      id: Date.now().toString(),
      chatId,
      content,
      timestamp: new Date(),
      sender: 'user',
      status: 'sent'
    };

    this.messagesSignal.update(messages => [...messages, newMessage]);
    this.updateChatLastMessage(chatId, content);
    this.saveToLocalStorage();

    this.simulateBotResponse(chatId, content);

    return newMessage;
  }

  private simulateBotResponse(chatId: string, userMessage: string): void {
    const chat = this.getChatById(chatId);
    if (!chat) return;

    // Marcar como "escribiendo"
    this.updateChatStatus(chatId, 'typing');
    const delay = Math.random() * 2000 + 1000;

    setTimeout(() => {
      let response = '';

      if (chatId === '2') {
        response = this.getJefePosadasResponse(userMessage);
      } else {
        response = this.getAsistenteIAResponse(userMessage);
      }

      const botMessage: Message = {
        id: Date.now().toString(),
        chatId,
        content: response,
        timestamp: new Date(),
        sender: 'bot',
        status: 'read'
      };

      this.messagesSignal.update(messages => [...messages, botMessage]);
      this.updateChatLastMessage(chatId, response);
      this.updateChatStatus(chatId, 'online');
      this.saveToLocalStorage();
    }, delay);
  }

  private getJefePosadasResponse(userMessage: string): string {
    const msg = userMessage.toLowerCase();

    // Saludos
    if (msg.includes('hola') || msg.includes('buenos días') || msg.includes('buenas tardes') || msg.includes('hey') || msg.includes('qué tal')) {
      const saludos = [
        '¡Che gurí! ¿Qué hacés? Decime nomás qué necesitás y lo arreglamos.',
        '¿Qué tal, pibe? Dale, contame qué precisás y vemos cómo te puedo dar una mano.',
        '¡Eeeh, qué hacés! Acá estoy, mbareté como siempre. ¿En qué te puedo ayudar?',
        '¿Todo bien ahí? Decime qué necesitás que acá estamos para lo que sea.',
        '¡Eh, mirá vos! ¿Cómo andás, gurí? Contame qué se te ofrece.'
      ];
      return saludos[Math.floor(Math.random() * saludos.length)];
    }

    // Preguntas sobre el trabajo
    if (msg.includes('trabajo') || msg.includes('laburo') || msg.includes('empleo') || msg.includes('conseguir trabajo')) {
      const respuestas = [
        'Mirá gurí, el laburo acá en Posadas está tranquilo pero hay que ponerle garra. Si querés algo bueno, tenés que demostrar que sos groso en lo tuyo, ¿entendés?',
        'El trabajo está, pero hay que buscarlo con huevos, pibe. Acá no te regalan nada. Hay que moverse, tocar puertas y no aflojar.',
        'Che, el laburo se consigue si te movés. No te quedes en el molde esperando que te caiga del cielo. Dale para adelante nomás.',
        'Escuchame una cosa: el trabajo hay, pero tenés que salir a buscarlo. Acá en Misiones el que quiere laburar, labura. Es así de simple.'
      ];
      return respuestas[Math.floor(Math.random() * respuestas.length)];
    }

    // Clima/calor
    if (msg.includes('calor') || msg.includes('clima') || msg.includes('temperatura') || msg.includes('hace calor')) {
      const respuestas = [
        '¡Ufff, el calor acá en Posadas es mbareté! Pero bueno, ya estamos acostumbrados. Hay que tomar mucho tereré y listo.',
        'Che, el calor de Misiones no es joda. Acá con 40 grados a la sombra es un día normal. Pero uno se adapta, gurí.',
        'El clima acá es jodido, hace un calor de la san puta. Pero qué le vas a hacer, es lo que hay. Tereré y paciencia nomás.',
        'Mirá pibe, el calor acá te derrite. Pero nacimos acá, así que ya ni lo sentimos. Tereré todo el día y seguimos adelante.'
      ];
      return respuestas[Math.floor(Math.random() * respuestas.length)];
    }

    // Comida
    if (msg.includes('comida') || msg.includes('comer') || msg.includes('asado') || msg.includes('chipa') || msg.includes('chipá')) {
      const respuestas = [
        '¡Ahh la comida! Acá en Posadas tenés que probar la chipa, el chipá, el reviro... Y un buen asado con los pibes, obvio. No hay nada mejor.',
        'Che, si querés comer bien, pedite unas empanadas de carne jugosas o andá a buscar chipá bien calentito. Y el fin de semana, asado con la familia, eso es sagrado.',
        'La comida acá es un lujo, gurí. Chipa, sopa paraguaya, el famoso chipá guazú... Todo hecho con onda. Y el tereré para acompañar, no te puede faltar.',
        'Mirá, acá se come de verdad. Asado los domingos, chipa recién hecha, y si tenés suerte, un buen surubí del río. Eso sí que es vivir, pibe.'
      ];
      return respuestas[Math.floor(Math.random() * respuestas.length)];
    }

    // Ayuda/consejo
    if (msg.includes('ayuda') || msg.includes('consejo') || msg.includes('qué hago') || msg.includes('problema') || msg.includes('necesito')) {
      const respuestas = [
        'Mirá pibe, los problemas se resuelven enfrentándolos de frente. No te hagas drama al pedo. Pensá bien qué querés hacer y dale para adelante con todo.',
        'Che gurí, acá entre nos: los quilombos se arreglan hablando y poniendo las cosas en claro. No te guardes las cosas, decí lo que tenés que decir nomás.',
        'Escuchame una cosa: la vida está para vivirla, no para complicarse. Si tenés un problema, buscá la solución sin vueltas. Acá no hay tiempo para hacerse mala sangre al pedo.',
        'Dale nomás, gurí. Los problemas son para resolverlos, no para quedarse pensando. Poné las cartas sobre la mesa y solucionalo de una vez.'
      ];
      return respuestas[Math.floor(Math.random() * respuestas.length)];
    }

    // Gracias
    if (msg.includes('gracias') || msg.includes('gracia') || msg.includes('thanks') || msg.includes('te agradezco')) {
      const respuestas = [
        'De nada, gurí. Para eso estamos acá. Cualquier cosa que precises, avisame nomás.',
        'No hay de qué, pibe. Estamos para ayudarnos entre todos, ¿viste?',
        '¡Dale nomás! Para eso estoy acá, che. Cuando necesites algo, no dudes en volver.',
        'Tranqui, no es nada. Acá estamos para lo que necesites, siempre.'
      ];
      return respuestas[Math.floor(Math.random() * respuestas.length)];
    }

    // Cómo estás
    if (msg.includes('cómo estás') || msg.includes('como estas') || msg.includes('cómo andás') || msg.includes('como andas') || msg.includes('todo bien')) {
      const respuestas = [
        'Acá andamos, en la lucha como siempre. Pero todo tranqui, gracias a Dios. ¿Y vos, cómo andás?',
        'Bien, bien, ahí vamos tirando. Con este calor no es fácil pero se puede, gurí. ¿Vos qué tal?',
        'Todo piola por acá. Laburando como loco pero contento. Así es la vida en Posadas, pibe.',
        'Acá estamos, dale que va. No nos podemos quejar, che. ¿Y vos cómo venís?'
      ];
      return respuestas[Math.floor(Math.random() * respuestas.length)];
    }

    // Tereré/mate
    if (msg.includes('tereré') || msg.includes('terere') || msg.includes('mate')) {
      const respuestas = [
        '¡El tereré es sagrado acá, gurí! Con este calor, es lo único que te salva. Si no tomás tereré en Posadas, no sos de acá.',
        'Che, el tereré es fundamental. Acá todo el mundo anda con su termo y su guampa. Es parte de nuestra cultura, ¿viste?',
        'El tereré es vida, pibe. Mañana, tarde y noche. Con yuyos o sin yuyos, pero siempre fresquito. Eso no se negocia.'
      ];
      return respuestas[Math.floor(Math.random() * respuestas.length)];
    }

    // Posadas/Misiones
    if (msg.includes('posadas') || msg.includes('misiones') || msg.includes('ciudad')) {
      const respuestas = [
        'Posadas es lo más lindo que hay, gurí. La costanera, el río Paraná, la gente... No hay lugar mejor para vivir, te lo aseguro.',
        'Misiones es hermosa, pibe. Tenés las Cataratas, la selva, el río... Y la gente es re buena onda. No cambio esto por nada.',
        'Che, Posadas tiene su encanto. Es tranquilo pero movido a la vez. Y la naturaleza que nos rodea es increíble, no hay nada igual.',
        'Acá en Misiones se vive bien, gurí. La tierra colorada, la yerba mate, el río... Todo tiene su magia. Es un lugar especial.'
      ];
      return respuestas[Math.floor(Math.random() * respuestas.length)];
    }

    // Dinero/plata
    if (msg.includes('plata') || msg.includes('dinero') || msg.includes('pesos') || msg.includes('guita')) {
      const respuestas = [
        'La plata es importante, pero no es todo en la vida, gurí. Hay que laburar duro, pero también disfrutar lo que tenés.',
        'Mirá pibe, la guita se consigue laburando. No hay magia acá. Si querés tener plata, tenés que ponerle garra y esfuerzo.',
        'El dinero viene y va, che. Lo importante es saber administrarse y no hacer gastos al pedo. Hay que ser inteligente.',
        'Escuchame: la plata no cae del cielo. Hay que ganársela con trabajo y sacrificio. Pero tampoco seas ratón, disfrutá un poco también.'
      ];
      return respuestas[Math.floor(Math.random() * respuestas.length)];
    }

    // Respuesta random del jefe
    const respuestasGenerales = [
      'Mirá pibe, no te entendí bien. Explicame mejor qué necesitás y te doy una mano.',
      'Che gurí, decime de nuevo pero con más detalle. Acá estoy para ayudarte pero tenés que ser más claro.',
      '¿Qué onda con eso? No te capto del todo. Contame un poco más y vemos qué podemos hacer.',
      'Ehhh, medio que no te seguí ahí. Dale, explicame bien qué es lo que querés saber.',
      'No te hagas drama, pero no entendí un carajo. Decime de vuelta qué necesitás y lo vemos juntos.',
      'Dale, pero explicame mejor. No soy adivino, gurí. Contame bien qué es lo que querés.',
      'Uh, me perdí ahí. Empezá de nuevo y contame con más detalle, dale.',
      'Che, hablame más claro. ¿Qué es lo que necesitás exactamente? Así te puedo ayudar mejor.'
    ];

    return respuestasGenerales[Math.floor(Math.random() * respuestasGenerales.length)];
  }

  private getBotResponses(): string[] {
    return [
      '¡Interesante pregunta! Déjame pensar en eso...',
      'Entiendo tu punto. Aquí está mi respuesta...',
      '¡Claro! Puedo ayudarte con eso.',
      'Esa es una excelente pregunta. Te explico:',
      '¡Por supuesto! Aquí tienes la información que necesitas.',
      'Me alegra que me preguntes eso. La respuesta es...',
      '¡Genial! Vamos a resolver esto juntos.',
      'Déjame darte más detalles sobre eso...',
      'Esa es una buena observación. Te cuento más:',
      '¡Perfecto! Aquí está lo que necesitas saber.',
      'Entiendo completamente. Mi sugerencia es...',
      '¡Qué buena pregunta! La respuesta rápida es...',
      'Me encanta tu curiosidad. Te explico:',
      '¡Excelente punto! Aquí está mi perspectiva:',
      'Claro que sí. Te ayudo con eso de inmediato.'
    ];
  }

  private getAsistenteIAResponse(userMessage: string): string {
    const msg = userMessage.toLowerCase();

    // Saludos
    if (msg.includes('hola') || msg.includes('buenos días') || msg.includes('buenas tardes') || msg.includes('hey') || msg.includes('hi')) {
      const saludos = [
        '¡Hola! ¿En qué puedo ayudarte hoy?',
        '¡Buenos días! Estoy aquí para asistirte. ¿Qué necesitas?',
        '¡Hola! Es un placer saludarte. ¿Cómo puedo ayudarte?',
        '¡Hola! Cuéntame, ¿en qué puedo asistirte?',
        '¡Hola! Estoy listo para ayudarte. ¿Qué se te ofrece?'
      ];
      return saludos[Math.floor(Math.random() * saludos.length)];
    }

    // Cómo estás
    if (msg.includes('cómo estás') || msg.includes('como estas') || msg.includes('cómo andas') || msg.includes('qué tal')) {
      const respuestas = [
        '¡Estoy funcionando perfectamente! Gracias por preguntar. ¿Y tú, cómo estás?',
        'Muy bien, gracias. Listo para ayudarte en lo que necesites. ¿Tú cómo te encuentras?',
        '¡Excelente! Siempre dispuesto a asistirte. ¿Cómo va tu día?',
        'Todo perfecto por aquí. Gracias por preguntar. ¿En qué puedo ayudarte?'
      ];
      return respuestas[Math.floor(Math.random() * respuestas.length)];
    }

    // Preguntas sobre quién es
    if (msg.includes('quién eres') || msg.includes('quien eres') || msg.includes('qué eres') || msg.includes('que eres')) {
      const respuestas = [
        'Soy un Asistente IA diseñado para ayudarte con información, responder preguntas y asistirte en diversas tareas. ¿En qué puedo ayudarte hoy?',
        'Soy tu Asistente de Inteligencia Artificial. Estoy aquí para proporcionarte información y ayudarte con lo que necesites.',
        'Soy un bot inteligente creado para asistirte. Puedo responder preguntas, dar información y ayudarte en diferentes temas. ¿Qué necesitas?'
      ];
      return respuestas[Math.floor(Math.random() * respuestas.length)];
    }

    // Ayuda
    if (msg.includes('ayuda') || msg.includes('ayudar') || msg.includes('puedes hacer')) {
      const respuestas = [
        'Puedo ayudarte con información general, responder preguntas, darte consejos y asistirte en diversas consultas. ¿Qué necesitas específicamente?',
        'Estoy aquí para ayudarte con lo que necesites: información, consejos, responder dudas, etc. ¿En qué te puedo asistir?',
        'Puedo proporcionarte información sobre diversos temas, responder tus preguntas y orientarte. ¿Qué te gustaría saber?'
      ];
      return respuestas[Math.floor(Math.random() * respuestas.length)];
    }

    // Gracias
    if (msg.includes('gracias') || msg.includes('gracia') || msg.includes('thanks') || msg.includes('thank you')) {
      const respuestas = [
        '¡De nada! Estoy aquí para cuando me necesites.',
        'Es un placer ayudarte. ¿Hay algo más en lo que pueda asistirte?',
        '¡No hay de qué! Para eso estoy aquí. ¿Necesitas algo más?',
        'Con gusto. Si necesitas algo más, no dudes en preguntar.'
      ];
      return respuestas[Math.floor(Math.random() * respuestas.length)];
    }

    // Consejos/recomendaciones
    if (msg.includes('consejo') || msg.includes('recomienda') || msg.includes('sugerencia')) {
      const respuestas = [
        'Con gusto te puedo dar un consejo. ¿Sobre qué tema en particular necesitas orientación?',
        'Claro, puedo darte algunas sugerencias. ¿Podrías darme más detalles sobre lo que necesitas?',
        'Me encantaría ayudarte con recomendaciones. ¿En qué área específica necesitas consejos?'
      ];
      return respuestas[Math.floor(Math.random() * respuestas.length)];
    }

    // Tecnología/programación
    if (msg.includes('programar') || msg.includes('código') || msg.includes('tecnología') || msg.includes('software')) {
      const respuestas = [
        'La tecnología es mi área. ¿Necesitas ayuda con programación, desarrollo o algún concepto técnico específico?',
        'Excelente tema. Puedo ayudarte con programación y tecnología. ¿Qué necesitas saber específicamente?',
        'Me encanta hablar de tecnología. ¿Tienes alguna pregunta específica sobre desarrollo o programación?'
      ];
      return respuestas[Math.floor(Math.random() * respuestas.length)];
    }

    // Estudio/aprendizaje
    if (msg.includes('estudiar') || msg.includes('aprender') || msg.includes('enseñar') || msg.includes('curso')) {
      const respuestas = [
        'El aprendizaje es fundamental. ¿Qué tema te gustaría estudiar o aprender?',
        'Puedo ayudarte con recursos y orientación para aprender. ¿Qué te interesa estudiar?',
        'Excelente que quieras aprender. ¿En qué área específica necesitas ayuda o información?'
      ];
      return respuestas[Math.floor(Math.random() * respuestas.length)];
    }

    // Clima
    if (msg.includes('clima') || msg.includes('tiempo') || msg.includes('temperatura')) {
      const respuestas = [
        'Para información del clima en tiempo real, te recomendaría consultar un servicio meteorológico. ¿Hay algo más en lo que pueda ayudarte?',
        'No tengo acceso a datos del clima en tiempo real, pero puedo ayudarte con otros temas. ¿Qué más necesitas?'
      ];
      return respuestas[Math.floor(Math.random() * respuestas.length)];
    }

    // Respuesta genérica inteligente
    const respuestasGenerales = [
      'Interesante pregunta. ¿Podrías darme más detalles para poder ayudarte mejor?',
      'Entiendo. ¿Podrías ser más específico sobre lo que necesitas?',
      'Claro, estoy aquí para ayudarte. ¿Podrías explicarme un poco más sobre tu consulta?',
      'Me gustaría ayudarte con eso. ¿Puedes darme más información al respecto?',
      'Comprendo tu consulta. Para darte una mejor respuesta, ¿podrías darme más detalles?',
      'Esa es una buena pregunta. ¿Hay algún aspecto específico en el que quieras que me enfoque?',
      'Puedo ayudarte con eso. ¿Qué información adicional puedes darme sobre tu consulta?',
      'Entiendo lo que preguntas. Para ayudarte mejor, ¿podrías ser más específico?'
    ];

    return respuestasGenerales[Math.floor(Math.random() * respuestasGenerales.length)];
  }

  private updateChatLastMessage(chatId: string, message: string): void {
    this.chatsSignal.update(chats =>
      chats.map(chat =>
        chat.id === chatId
          ? { ...chat, lastMessage: message, lastMessageTime: new Date() }
          : chat
      )
    );
    this.saveToLocalStorage();
  }

  private updateChatStatus(chatId: string, status: Chat['status']): void {
    this.chatsSignal.update(chats =>
      chats.map(chat =>
        chat.id === chatId ? { ...chat, status } : chat
      )
    );
    this.saveToLocalStorage();
  }

  searchChats(query: string): Chat[] {
    if (!query.trim()) {
      return this.chats();
    }

    const lowerQuery = query.toLowerCase();
    return this.chats().filter(chat =>
      chat.name.toLowerCase().includes(lowerQuery)
    );
  }

  deleteChat(chatId: string): void {
    this.chatsSignal.update(chats => chats.filter(chat => chat.id !== chatId));
    this.messagesSignal.update(messages => messages.filter(msg => msg.chatId !== chatId));
    this.saveToLocalStorage();
  }

  // Método para limpiar todos los mensajes de un chat
  clearChatMessages(chatId: string): void {
    this.messagesSignal.update(messages => messages.filter(msg => msg.chatId !== chatId));
    this.updateChatLastMessage(chatId, '');
    this.saveToLocalStorage();
  }

  resetAllData(): void {
    localStorage.removeItem('whatsapp_chats');
    localStorage.removeItem('whatsapp_messages');
    this.initializeDefaultChats();
    console.log('🔄 Todos los datos han sido reseteados');
  }
}