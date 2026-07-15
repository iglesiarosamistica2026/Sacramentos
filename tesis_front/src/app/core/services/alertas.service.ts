import { Injectable } from '@angular/core';
import Swal from 'sweetalert2';

@Injectable({
  providedIn: 'root'
})
export class AlertasService {

  constructor() { }

  toast(tipo: 'success' | 'error' | 'warning', mensaje: string) {
    Swal.fire({
      position: 'bottom-end',
      icon: tipo,
      title: mensaje,
      showConfirmButton: false,
      timer: 2200,
      toast: true,
      width: 450
    });
  }

  confirmar(mensaje: string): Promise<boolean> {
    return Swal.fire({
      title: mensaje,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
      reverseButtons: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6'
    }).then((result) => {
      return result.isConfirmed;
    });
  }

}
