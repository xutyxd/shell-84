import { _isNumberValue } from '@angular/cdk/coercion';
import { DataSource } from '@angular/cdk/collections';
import {
  CDK_ROW_TEMPLATE,
  CDK_TABLE,
  CdkCell,
  CdkCellDef,
  CdkCellOutlet,
  CdkColumnDef,
  CdkFooterCell,
  CdkFooterCellDef,
  CdkFooterRow,
  CdkFooterRowDef,
  CdkHeaderCell,
  CdkHeaderCellDef,
  CdkHeaderRow,
  CdkHeaderRowDef,
  CdkNoDataRow,
  CdkRow,
  CdkRowDef,
  CdkTable,
  DataRowOutlet,
  FooterRowOutlet,
  HeaderRowOutlet,
  NoDataRowOutlet,
  STICKY_POSITIONING_LISTENER,
} from '@angular/cdk/table';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  Directive,
  Input,
  ModelSignal,
  OutputRef,
  Signal,
  ViewEncapsulation,
} from '@angular/core';
import { outputToObservable } from '@angular/core/rxjs-interop';
import { BehaviorSubject, combineLatest, map, merge, Observable, of, startWith, Subject, Subscription } from 'rxjs';

/**
 * Data table on a native `<table>`, built on `@angular/cdk/table` with the same API as `mat-table`.
 *
 *   <table s84-table [dataSource]="sessions" interactive>
 *     <ng-container s84ColumnDef="id">
 *       <th s84-header-cell *s84HeaderCellDef>Session ID</th>
 *       <td s84-cell *s84CellDef="let s" class="s84-cell--mono">{{ s.id }}</td>
 *     </ng-container>
 *     <tr s84-header-row *s84HeaderRowDef="columns"></tr>
 *     <tr s84-row *s84RowDef="let row; columns: columns"></tr>
 *     <tr *s84NoDataRow><td [attr.colspan]="columns.length">No sessions</td></tr>
 *   </table>
 */
@Component({
  selector: 'table[s84-table]',
  exportAs: 's84Table',
  imports: [HeaderRowOutlet, DataRowOutlet, NoDataRowOutlet, FooterRowOutlet],
  template: `
    <ng-content select="caption" />
    <ng-content select="colgroup, col" />
    <thead role="rowgroup"><ng-container headerRowOutlet /></thead>
    <tbody role="rowgroup">
      <ng-container rowOutlet />
      <ng-container noDataRowOutlet />
    </tbody>
    <tfoot role="rowgroup"><ng-container footerRowOutlet /></tfoot>
  `,
  styleUrl: 'table.scss',
  encapsulation: ViewEncapsulation.None,
  // The CDK table drives its own rendering.
  changeDetection: ChangeDetectionStrategy.Eager,
  providers: [
    { provide: CdkTable, useExisting: S84Table },
    { provide: CDK_TABLE, useExisting: S84Table },
    { provide: STICKY_POSITIONING_LISTENER, useValue: null },
  ],
  host: {
    class: 's84-table',
    '[class.s84-table--fixed]': 'fixedLayout',
    '[class.s84-table--interactive]': 'interactive',
    '[class.s84-table--dense]': 'dense',
  },
})
export class S84Table<T> extends CdkTable<T> {
  protected override stickyCssClass = 's84-table-sticky';
  protected override needsPositionStickyOnElement = false;
  /** Highlights rows on hover, for clickable rows. */
  @Input({ transform: booleanAttribute }) interactive = false;
  /** Smaller row padding. */
  @Input({ transform: booleanAttribute }) dense = false;
}

@Directive({
  selector: '[s84CellDef]',
  providers: [{ provide: CdkCellDef, useExisting: S84CellDef }],
})
export class S84CellDef extends CdkCellDef {}

@Directive({
  selector: '[s84HeaderCellDef]',
  providers: [{ provide: CdkHeaderCellDef, useExisting: S84HeaderCellDef }],
})
export class S84HeaderCellDef extends CdkHeaderCellDef {}

@Directive({
  selector: '[s84FooterCellDef]',
  providers: [{ provide: CdkFooterCellDef, useExisting: S84FooterCellDef }],
})
export class S84FooterCellDef extends CdkFooterCellDef {}

@Directive({
  selector: '[s84ColumnDef]',
  providers: [{ provide: CdkColumnDef, useExisting: S84ColumnDef }],
})
export class S84ColumnDef extends CdkColumnDef {
  @Input('s84ColumnDef')
  override get name(): string {
    return this._name;
  }
  override set name(name: string) {
    this._setNameInput(name);
  }

  protected override _updateColumnCssClassName(): void {
    super._updateColumnCssClassName();
    this._columnCssClassName!.push(`s84-column-${this.cssClassFriendlyName}`);
  }
}

@Directive({
  selector: 'th[s84-header-cell]',
  host: { class: 's84-header-cell', role: 'columnheader' },
})
export class S84HeaderCell extends CdkHeaderCell {}

@Directive({
  selector: 'td[s84-footer-cell]',
  host: { class: 's84-footer-cell' },
})
export class S84FooterCell extends CdkFooterCell {}

@Directive({
  selector: 'td[s84-cell]',
  host: { class: 's84-cell' },
})
export class S84Cell extends CdkCell {}

@Directive({
  selector: '[s84HeaderRowDef]',
  providers: [{ provide: CdkHeaderRowDef, useExisting: S84HeaderRowDef }],
  inputs: [
    { name: 'columns', alias: 's84HeaderRowDef' },
    { name: 'sticky', alias: 's84HeaderRowDefSticky', transform: booleanAttribute },
  ],
})
export class S84HeaderRowDef extends CdkHeaderRowDef {}

@Directive({
  selector: '[s84FooterRowDef]',
  providers: [{ provide: CdkFooterRowDef, useExisting: S84FooterRowDef }],
  inputs: [
    { name: 'columns', alias: 's84FooterRowDef' },
    { name: 'sticky', alias: 's84FooterRowDefSticky', transform: booleanAttribute },
  ],
})
export class S84FooterRowDef extends CdkFooterRowDef {}

@Directive({
  selector: '[s84RowDef]',
  providers: [{ provide: CdkRowDef, useExisting: S84RowDef }],
  inputs: [
    { name: 'columns', alias: 's84RowDefColumns' },
    { name: 'when', alias: 's84RowDefWhen' },
  ],
})
export class S84RowDef<T> extends CdkRowDef<T> {}

@Component({
  selector: 'tr[s84-header-row]',
  exportAs: 's84HeaderRow',
  template: CDK_ROW_TEMPLATE,
  imports: [CdkCellOutlet],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.Eager,
  providers: [{ provide: CdkHeaderRow, useExisting: S84HeaderRow }],
  host: { class: 's84-header-row', role: 'row' },
})
export class S84HeaderRow extends CdkHeaderRow {}

@Component({
  selector: 'tr[s84-footer-row]',
  exportAs: 's84FooterRow',
  template: CDK_ROW_TEMPLATE,
  imports: [CdkCellOutlet],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.Eager,
  providers: [{ provide: CdkFooterRow, useExisting: S84FooterRow }],
  host: { class: 's84-footer-row', role: 'row' },
})
export class S84FooterRow extends CdkFooterRow {}

@Component({
  selector: 'tr[s84-row]',
  exportAs: 's84Row',
  template: CDK_ROW_TEMPLATE,
  imports: [CdkCellOutlet],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.Eager,
  providers: [{ provide: CdkRow, useExisting: S84Row }],
  host: { class: 's84-row', role: 'row' },
})
export class S84Row extends CdkRow {}

/** Row shown when no data rows are rendered: `<tr *s84NoDataRow>…</tr>`. */
@Directive({
  selector: 'ng-template[s84NoDataRow]',
  providers: [{ provide: CdkNoDataRow, useExisting: S84NoDataRow }],
})
export class S84NoDataRow extends CdkNoDataRow {
  override _cellSelector = 'td, s84-cell, [s84-cell], .s84-cell';
  constructor() {
    super();
    this._contentClassNames.push('s84-no-data-row', 's84-row');
    this._cellClassNames.push('s84-cell', 's84-no-data-cell');
  }
}

export const S84_TABLE = [
  S84Table,
  S84CellDef,
  S84HeaderCellDef,
  S84FooterCellDef,
  S84ColumnDef,
  S84HeaderCell,
  S84FooterCell,
  S84Cell,
  S84HeaderRowDef,
  S84FooterRowDef,
  S84RowDef,
  S84HeaderRow,
  S84FooterRow,
  S84Row,
  S84NoDataRow,
] as const;

/** What `S84TableDataSource` needs from a sort directive (`S84Sort` matches it). */
export interface S84TableSort {
  readonly active: Signal<string>;
  readonly direction: Signal<'asc' | 'desc' | ''>;
  readonly sortChange: OutputRef<unknown>;
}

/** What `S84TableDataSource` needs from a paginator (`S84Paginator` matches it). */
export interface S84TablePaginator {
  readonly pageIndex: ModelSignal<number>;
  readonly pageSize: Signal<number>;
  readonly length: ModelSignal<number>;
  readonly page: OutputRef<unknown>;
}

/**
 * Client-side data source with filtering, sorting and paging, like `MatTableDataSource`.
 *
 *   readonly sessions = new S84TableDataSource(SESSIONS);
 *   constructor() { afterNextRender(() => { this.sessions.sort = this.sort(); this.sessions.paginator = this.paginator(); }); }
 */
export class S84TableDataSource<T> extends DataSource<T> {
  private readonly dataStream: BehaviorSubject<T[]>;
  private readonly filterStream = new BehaviorSubject('');
  private readonly renderData = new BehaviorSubject<T[]>([]);
  private readonly internalPageChanges = new Subject<void>();
  private renderSub: Subscription | null = null;
  private _sort: S84TableSort | null = null;
  private _paginator: S84TablePaginator | null = null;

  /** The data after filtering, before sorting and paging. */
  filteredData: T[] = [];

  constructor(initialData: T[] = []) {
    super();
    this.dataStream = new BehaviorSubject(initialData);
    this.updateSubscription();
  }

  get data(): T[] {
    return this.dataStream.value;
  }
  set data(data: T[]) {
    this.dataStream.next(Array.isArray(data) ? data : []);
  }

  /** Text the rows are filtered by (see `filterPredicate`). */
  get filter(): string {
    return this.filterStream.value;
  }
  set filter(filter: string) {
    this.filterStream.next(filter);
  }

  get sort(): S84TableSort | null {
    return this._sort;
  }
  set sort(sort: S84TableSort | null | undefined) {
    this._sort = sort ?? null;
    this.updateSubscription();
  }

  get paginator(): S84TablePaginator | null {
    return this._paginator;
  }
  set paginator(paginator: S84TablePaginator | null | undefined) {
    this._paginator = paginator ?? null;
    this.updateSubscription();
  }

  /** Value a row is sorted by for a column. Numeric strings sort as numbers. */
  sortingDataAccessor = (data: T, column: string): string | number => {
    const value = (data as Record<string, unknown>)[column];
    if (_isNumberValue(value)) {
      const n = Number(value);
      return n < Number.MAX_SAFE_INTEGER ? n : (value as string);
    }
    return value as string;
  };

  sortData = (data: T[], sort: S84TableSort): T[] => {
    const active = sort.active();
    const direction = sort.direction();
    if (!active || !direction) return data;
    return data.sort((a, b) => {
      let valueA: string | number = this.sortingDataAccessor(a, active);
      let valueB: string | number = this.sortingDataAccessor(b, active);
      if (typeof valueA !== typeof valueB) {
        if (typeof valueA === 'number') valueA = String(valueA);
        if (typeof valueB === 'number') valueB = String(valueB);
      }
      let result = 0;
      if (valueA != null && valueB != null) result = valueA > valueB ? 1 : valueA < valueB ? -1 : 0;
      else if (valueA != null) result = 1;
      else if (valueB != null) result = -1;
      return result * (direction === 'asc' ? 1 : -1);
    });
  };

  /** Whether a row matches the filter. Default: any value contains the text, case-insensitively. */
  filterPredicate = (data: T, filter: string): boolean => {
    const needle = filter.trim().toLowerCase();
    return Object.values(data as object).some((value) => `${value}`.toLowerCase().includes(needle));
  };

  connect(): Observable<T[]> {
    if (!this.renderSub) this.updateSubscription();
    return this.renderData;
  }

  disconnect(): void {
    this.renderSub?.unsubscribe();
    this.renderSub = null;
  }

  private updateSubscription(): void {
    const sortChange = this._sort ? outputToObservable(this._sort.sortChange).pipe(startWith(null)) : of(null);
    const pageChange = this._paginator
      ? merge(outputToObservable(this._paginator.page), this.internalPageChanges).pipe(startWith(null))
      : of(null);
    const filtered = combineLatest([this.dataStream, this.filterStream]).pipe(map(([data]) => this.filterData(data)));
    const ordered = combineLatest([filtered, sortChange]).pipe(
      map(([data]) => (this._sort ? this.sortData(data.slice(), this._sort) : data)),
    );
    const paged = combineLatest([ordered, pageChange]).pipe(map(([data]) => this.pageData(data)));
    this.renderSub?.unsubscribe();
    this.renderSub = paged.subscribe((data) => this.renderData.next(data));
  }

  private filterData(data: T[]): T[] {
    const filter = this.filter;
    this.filteredData = !filter ? data : data.filter((row) => this.filterPredicate(row, filter));
    this.updatePaginator(this.filteredData.length);
    return this.filteredData;
  }

  private pageData(data: T[]): T[] {
    const paginator = this._paginator;
    if (!paginator) return data;
    const start = paginator.pageIndex() * paginator.pageSize();
    return data.slice(start, start + paginator.pageSize());
  }

  private updatePaginator(length: number): void {
    const paginator = this._paginator;
    if (!paginator) return;
    paginator.length.set(length);
    const lastPage = Math.max(Math.ceil(length / paginator.pageSize()) - 1, 0);
    if (paginator.pageIndex() > lastPage) {
      paginator.pageIndex.set(lastPage);
      queueMicrotask(() => this.internalPageChanges.next());
    }
  }
}
