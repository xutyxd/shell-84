import { _IdGenerator } from '@angular/cdk/a11y';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  model,
  output,
  ViewEncapsulation,
} from '@angular/core';
import { S84IconButton } from '@xutyxd/shell-84/button';
import { S84Intl, S84Option } from '@xutyxd/shell-84/core';
import { S84Icon } from '@xutyxd/shell-84/icon';
import { S84Select } from '@xutyxd/shell-84/select';

export interface S84PageEvent {
  pageIndex: number;
  previousPageIndex: number;
  pageSize: number;
  length: number;
}

/**
 * Page controls for long lists and tables. Connect it to `S84TableDataSource.paginator`
 * or listen to `(page)`.
 *
 *   <s84-paginator [length]="total" [pageSize]="25" [pageSizeOptions]="[10, 25, 50]" (page)="load($event)" />
 */
@Component({
  selector: 's84-paginator',
  exportAs: 's84Paginator',
  imports: [S84Select, S84Option, S84IconButton, S84Icon],
  template: `
    @if (!hidePageSize() && sizeOptions().length > 1) {
      <div class="s84-paginator__size">
        <span class="s84-paginator__label" [id]="labelId">{{ intl.itemsPerPage }}</span>
        <s84-select
          class="s84-paginator__select"
          [aria-labelledby]="labelId"
          [value]="pageSize()"
          [disabled]="disabled()"
          (selectionChange)="changePageSize($any($event.value))"
        >
          @for (size of sizeOptions(); track size) {
            <s84-option [value]="size">{{ size }}</s84-option>
          }
        </s84-select>
      </div>
    }
    <div class="s84-paginator__range" aria-live="polite">
      {{ intl.rangeLabel(pageIndex(), pageSize(), length()) }}
    </div>
    <div class="s84-paginator__nav">
      @if (showFirstLastButtons()) {
        <button s84-icon-button="text" size="sm" type="button" [attr.aria-label]="intl.firstPage"
          [disabled]="disabled() || !hasPrevious()" (click)="firstPage()">
          <s84-icon>first_page</s84-icon>
        </button>
      }
      <button s84-icon-button="text" size="sm" type="button" [attr.aria-label]="intl.previousPage"
        [disabled]="disabled() || !hasPrevious()" (click)="previousPage()">
        <s84-icon>chevron_left</s84-icon>
      </button>
      <button s84-icon-button="text" size="sm" type="button" [attr.aria-label]="intl.nextPage"
        [disabled]="disabled() || !hasNext()" (click)="nextPage()">
        <s84-icon>chevron_right</s84-icon>
      </button>
      @if (showFirstLastButtons()) {
        <button s84-icon-button="text" size="sm" type="button" [attr.aria-label]="intl.lastPage"
          [disabled]="disabled() || !hasNext()" (click)="lastPage()">
          <s84-icon>last_page</s84-icon>
        </button>
      }
    </div>
  `,
  styleUrl: 'paginator.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 's84-paginator', role: 'group' },
})
export class S84Paginator {
  protected readonly intl = inject(S84Intl);
  protected readonly labelId = inject(_IdGenerator).getId('s84-paginator-label-');

  readonly pageIndex = model(0);
  readonly pageSize = model(10);
  /** Total number of items. A connected `S84TableDataSource` keeps it up to date. */
  readonly length = model(0);
  readonly pageSizeOptions = input<readonly number[]>([]);
  readonly hidePageSize = input(false, { transform: booleanAttribute });
  readonly showFirstLastButtons = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly page = output<S84PageEvent>();

  protected readonly sizeOptions = computed(() =>
    [...new Set([...this.pageSizeOptions(), this.pageSize()])].sort((a, b) => a - b),
  );
  readonly numberOfPages = computed(() =>
    this.pageSize() ? Math.ceil(this.length() / this.pageSize()) : 0,
  );
  readonly hasPrevious = computed(() => this.pageIndex() >= 1 && this.pageSize() !== 0);
  readonly hasNext = computed(() => this.pageIndex() < this.numberOfPages() - 1 && this.pageSize() !== 0);

  firstPage(): void {
    if (this.hasPrevious()) this.goTo(0);
  }
  previousPage(): void {
    if (this.hasPrevious()) this.goTo(this.pageIndex() - 1);
  }
  nextPage(): void {
    if (this.hasNext()) this.goTo(this.pageIndex() + 1);
  }
  lastPage(): void {
    if (this.hasNext()) this.goTo(this.numberOfPages() - 1);
  }

  /** Changes the page size and keeps the first visible item on screen. */
  changePageSize(size: number): void {
    const firstItem = this.pageIndex() * this.pageSize();
    const previousPageIndex = this.pageIndex();
    this.pageSize.set(size);
    this.pageIndex.set(Math.floor(firstItem / size) || 0);
    this.emit(previousPageIndex);
  }

  private goTo(index: number): void {
    const previousPageIndex = this.pageIndex();
    this.pageIndex.set(index);
    this.emit(previousPageIndex);
  }

  private emit(previousPageIndex: number): void {
    this.page.emit({
      pageIndex: this.pageIndex(),
      previousPageIndex,
      pageSize: this.pageSize(),
      length: this.length(),
    });
  }
}
