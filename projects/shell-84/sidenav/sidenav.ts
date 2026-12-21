import { CdkTrapFocus } from '@angular/cdk/a11y';
import { ESCAPE, hasModifierKey } from '@angular/cdk/keycodes';
import { BreakpointObserver } from '@angular/cdk/layout';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  model,
  output,
  Signal,
  signal,
  untracked,
  ViewEncapsulation,
} from '@angular/core';

export type S84SidenavMode = 'over' | 'push' | 'side';

/**
 * Drawer panel inside an `s84-sidenav-container`.
 * `side` sits next to the content, `push` shifts it, `over` floats above it with a scrim.
 */
@Component({
  selector: 's84-sidenav, s84-drawer',
  exportAs: 's84Sidenav',
  hostDirectives: [CdkTrapFocus],
  template: '<div class="s84-sidenav__inner"><ng-content /></div>',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 's84-sidenav',
    '[class.s84-sidenav--end]': 'position() === "end"',
    '[class.s84-sidenav--opened]': 'opened()',
    '[class]': '"s84-sidenav--" + mode()',
    '[attr.role]': 'mode() === "side" ? null : "dialog"',
    '[attr.aria-modal]': 'mode() === "over" && opened() ? true : null',
    '[attr.inert]': 'opened() ? null : ""',
    '(keydown)': 'onKeydown($event)',
  },
})
export class S84Sidenav {
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly trap = inject(CdkTrapFocus);

  readonly mode = input<S84SidenavMode>('over');
  readonly position = input<'start' | 'end'>('start');
  readonly opened = model(false);
  /** Keeps it open on Escape and scrim clicks. */
  readonly disableClose = input(false, { transform: booleanAttribute });
  /** Focuses the first tabbable element when it opens (in `over` and `push` modes). */
  readonly autoFocus = input(true, { transform: booleanAttribute });
  readonly openedStart = output<void>();
  readonly closedStart = output<void>();

  private restoreFocus: HTMLElement | null = null;

  constructor() {
    effect(() => {
      const modal = this.mode() !== 'side';
      this.trap.enabled = modal && this.opened();
    });
    effect(() => {
      const opened = this.opened();
      untracked(() => {
        if (opened) {
          this.openedStart.emit();
          if (this.mode() !== 'side' && this.autoFocus()) {
            this.restoreFocus = document.activeElement as HTMLElement | null;
            setTimeout(() => this.trap.focusTrap.focusInitialElement());
          }
        } else {
          this.closedStart.emit();
          if (this.restoreFocus && this.element.nativeElement.contains(document.activeElement)) {
            this.restoreFocus.focus();
          }
          this.restoreFocus = null;
        }
      });
    });
  }

  open(): void {
    this.opened.set(true);
  }

  close(): void {
    this.opened.set(false);
  }

  toggle(): void {
    this.opened.update((opened) => !opened);
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (event.keyCode === ESCAPE && !hasModifierKey(event) && !this.disableClose() && this.mode() !== 'side') {
      event.stopPropagation();
      this.close();
    }
  }
}

/** Main content next to the sidenav. */
@Component({
  selector: 's84-sidenav-content, s84-drawer-content',
  template: '<ng-content />',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 's84-sidenav-content' },
})
export class S84SidenavContent {}

/**
 * Layout with one or two drawers.
 *
 *   <s84-sidenav-container>
 *     <s84-sidenav #nav [mode]="handset() ? 'over' : 'side'" [opened]="!handset()">…</s84-sidenav>
 *     <s84-sidenav-content>…</s84-sidenav-content>
 *   </s84-sidenav-container>
 */
@Component({
  selector: 's84-sidenav-container, s84-drawer-container',
  exportAs: 's84SidenavContainer',
  template: `
    <ng-content select="s84-sidenav, s84-drawer" />
    <div
      class="s84-sidenav-scrim"
      aria-hidden="true"
      [class.s84-sidenav-scrim--visible]="scrimVisible()"
      (click)="onScrimClick()"
    ></div>
    <ng-content select="s84-sidenav-content, s84-drawer-content" />
    <ng-content />
  `,
  styleUrl: 'sidenav.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 's84-sidenav-container',
    '[style.--s84-sidenav-push-start]': 'push("start")',
    '[style.--s84-sidenav-push-end]': 'push("end")',
  },
})
export class S84SidenavContainer {
  readonly sidenavs = contentChildren(S84Sidenav);
  /** Shows a scrim behind `push` drawers too (always shown for `over`). */
  readonly hasBackdrop = input<boolean | null>(null);

  protected readonly scrimVisible = computed(() =>
    this.sidenavs().some(
      (s) => s.opened() && (s.mode() === 'over' || (s.mode() === 'push' && this.hasBackdrop() !== false)),
    ),
  );

  protected push(position: 'start' | 'end'): string {
    const sidenav = this.sidenavs().find((s) => s.position() === position);
    if (!sidenav?.opened() || sidenav.mode() === 'over') return '0px';
    return 'var(--s84-sidenav-width)';
  }

  close(): void {
    this.sidenavs().forEach((s) => s.mode() !== 'side' && s.close());
  }

  protected onScrimClick(): void {
    this.sidenavs().forEach((s) => s.mode() !== 'side' && !s.disableClose() && s.close());
  }
}

/**
 * Signal that is true while the viewport matches `query` (narrow screens by default), handy for
 * switching a sidenav to `over` mode. Call it in an injection context.
 */
export function s84BreakpointMatches(query = '(max-width: 839.98px)'): Signal<boolean> {
  const observer = inject(BreakpointObserver);
  const matches = signal(observer.isMatched(query));
  const sub = observer.observe(query).subscribe((state) => matches.set(state.matches));
  inject(DestroyRef).onDestroy(() => sub.unsubscribe());
  return matches.asReadonly();
}

export const S84_SIDENAV = [S84SidenavContainer, S84Sidenav, S84SidenavContent] as const;
