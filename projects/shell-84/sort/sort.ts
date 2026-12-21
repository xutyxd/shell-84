import { CdkColumnDef } from '@angular/cdk/table';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  Directive,
  inject,
  input,
  model,
  OnInit,
  output,
  signal,
  ViewEncapsulation,
} from '@angular/core';
import { S84Intl } from '@xutyxd/shell-84/core';
import { S84Icon } from '@xutyxd/shell-84/icon';

export type S84SortDirection = 'asc' | 'desc' | '';

export interface S84SortState {
  active: string;
  direction: S84SortDirection;
}

export interface S84Sortable {
  id: string;
  start: S84SortDirection | null;
  disableClear: boolean | null;
}

/**
 * Sorting state for a table. Pair it with `s84-sort-header` on header cells and
 * `S84TableDataSource.sort`, or listen to `(sortChange)` for server-side sorting.
 *
 *   <table s84-table s84Sort [(s84SortActive)]="column" [dataSource]="rows">…
 */
@Directive({
  selector: '[s84Sort]',
  exportAs: 's84Sort',
})
export class S84Sort {
  readonly active = model('', { alias: 's84SortActive' });
  readonly direction = model<S84SortDirection>('', { alias: 's84SortDirection' });
  /** First direction when a header is clicked. */
  readonly start = input<'asc' | 'desc'>('asc', { alias: 's84SortStart' });
  /** Skips the unsorted state when cycling. */
  readonly disableClear = input(false, { alias: 's84SortDisableClear', transform: booleanAttribute });
  readonly disabled = input(false, { alias: 's84SortDisabled', transform: booleanAttribute });
  readonly sortChange = output<S84SortState>();

  /** Sorts by a column, cycling its direction if it is already active. */
  sort(sortable: S84Sortable): void {
    if (this.active() !== sortable.id) {
      this.active.set(sortable.id);
      this.direction.set(sortable.start ?? this.start());
    } else {
      this.direction.set(this.nextDirection(sortable));
    }
    this.sortChange.emit({ active: this.active(), direction: this.direction() });
  }

  private nextDirection(sortable: S84Sortable): S84SortDirection {
    const start = sortable.start ?? this.start();
    const cycle: S84SortDirection[] = start === 'desc' ? ['desc', 'asc'] : ['asc', 'desc'];
    if (!(sortable.disableClear ?? this.disableClear())) cycle.push('');
    const next = cycle.indexOf(this.direction()) + 1;
    return cycle[next >= cycle.length ? 0 : next];
  }
}

/**
 * Sortable column header. Uses the column name from `s84ColumnDef`, or `s84-sort-header="id"`.
 *
 *   <th s84-header-cell *s84HeaderCellDef s84-sort-header>Issued at</th>
 */
@Component({
  selector: '[s84-sort-header]',
  exportAs: 's84SortHeader',
  imports: [S84Icon],
  template: `
    <button
      type="button"
      class="s84-sort-header__button"
      [disabled]="isDisabled()"
      [attr.aria-description]="description()"
      (click)="toggle()"
    >
      <ng-content />
      <s84-icon class="s84-sort-header__arrow" [size]="16" aria-hidden="true">
        {{ direction() === 'desc' ? 'arrow_downward' : 'arrow_upward' }}
      </s84-icon>
    </button>
  `,
  styleUrl: 'sort.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 's84-sort-header',
    '[class.s84-sort-header--sorted]': 'direction() !== ""',
    '[class.s84-sort-header--end]': 'arrowPosition() === "before"',
    '[attr.aria-sort]': 'ariaSort()',
  },
})
export class S84SortHeader implements S84Sortable, OnInit {
  private readonly sorter = inject(S84Sort, { optional: true });
  private readonly columnDef = inject(CdkColumnDef, { optional: true });
  private readonly intl = inject(S84Intl);

  readonly idInput = input('', { alias: 's84-sort-header' });
  readonly startInput = input<S84SortDirection | null>(null, { alias: 'start' });
  readonly disableClearInput = input<boolean | null>(null, { alias: 'disableClear' });
  readonly disabled = input(false, { alias: 'sortHeaderDisabled', transform: booleanAttribute });
  /** `before` puts the arrow before the label, for end-aligned columns. */
  readonly arrowPosition = input<'before' | 'after'>('after');

  private readonly resolvedId = signal('');
  get id(): string {
    return this.resolvedId();
  }
  get start() {
    return this.startInput();
  }
  get disableClear() {
    return this.disableClearInput();
  }

  protected readonly direction = computed<S84SortDirection>(() =>
    this.sorter && this.resolvedId() && this.sorter.active() === this.resolvedId() ? this.sorter.direction() : '',
  );
  protected readonly isDisabled = computed(() => this.disabled() || !!this.sorter?.disabled());
  protected readonly ariaSort = computed(() =>
    this.direction() === 'asc' ? 'ascending' : this.direction() === 'desc' ? 'descending' : 'none',
  );
  protected readonly description = computed(() =>
    this.direction() === 'asc' ? this.intl.sortAscending : this.direction() === 'desc' ? this.intl.sortDescending : null,
  );

  ngOnInit(): void {
    this.resolvedId.set(this.idInput() || this.columnDef?.name || '');
  }

  toggle(): void {
    if (!this.sorter || this.isDisabled()) return;
    this.sorter.sort(this);
  }
}

export const S84_SORT = [S84Sort, S84SortHeader] as const;
