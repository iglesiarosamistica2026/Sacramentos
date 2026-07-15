import {
  AfterViewInit,
  Component,
  Input,
  Output,
  EventEmitter,
  ViewChild,
  OnChanges,
  SimpleChanges
} from '@angular/core';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';

@Component({
  selector: 'app-tabla-registros',
  templateUrl: './tabla-registros.component.html',
  styleUrls: ['./tabla-registros.component.css']
})
export class TablaRegistrosComponent implements AfterViewInit, OnChanges {

  @Input() data: any[] = [];
  @Input() displayedColumns: string[] = [];
  @Input() columnLabels: Record<string, string> = {};

  @Input() loading = false;
  @Input() showExportPdf = false;

  @Input() totalRecords = 0;
  @Input() pageIndex = 0;
  @Input() pageSize = 10;
  @Input() pageSizeOptions: number[] = [10, 20, 50, 100];

  @Output() pageChange = new EventEmitter<PageEvent>();

  @Output() editar = new EventEmitter<any>();
  @Output() eliminar = new EventEmitter<any>();
  @Output() verPdf = new EventEmitter<any>();
  @Output() descargarPdf = new EventEmitter<any>();

  dataSource = new MatTableDataSource<any>();

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['data']) {
      this.dataSource.data = this.data || [];
    }
  }

  ngAfterViewInit(): void {

  }

  onPaginator(event: PageEvent) {
    this.pageChange.emit(event);
  }

  onEditar(row: any) { this.editar.emit(row); }
  onEliminar(row: any) { this.eliminar.emit(row); }
  onVerPdf(row: any) { this.verPdf.emit(row); }
  onDescargarPdf(row: any) { this.descargarPdf.emit(row); }
}
