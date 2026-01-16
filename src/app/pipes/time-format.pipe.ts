import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'timeFormat',
  standalone: true
})
export class TimeFormatPipe implements PipeTransform {
  transform(value: Date | undefined): string {
    if (!value) return '';

    const now = new Date();
    const messageDate = new Date(value);
    const diffMs = now.getTime() - messageDate.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    // Menos de 1 minuto
    if (diffMins < 1) {
      return 'Ahora';
    }

    // Menos de 1 hora
    if (diffMins < 60) {
      return `${diffMins} min`;
    }

    // Hoy
    if (diffHours < 24 && messageDate.getDate() === now.getDate()) {
      const hours = messageDate.getHours().toString().padStart(2, '0');
      const minutes = messageDate.getMinutes().toString().padStart(2, '0');
      return `${hours}:${minutes}`;
    }

    // Ayer
    if (diffDays === 1) {
      return 'Ayer';
    }

    // Esta semana
    if (diffDays < 7) {
      const days = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
      return days[messageDate.getDay()];
    }

    // Más de una semana
    const day = messageDate.getDate().toString().padStart(2, '0');
    const month = (messageDate.getMonth() + 1).toString().padStart(2, '0');
    const year = messageDate.getFullYear();
    
    return `${day}/${month}/${year}`;
  }
}