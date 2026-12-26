import { LiveAnnouncer } from '@angular/cdk/a11y';
import { createGlobalPositionStrategy, createOverlayRef, OverlayRef } from '@angular/cdk/overlay';
import { ComponentPortal, ComponentType } from '@angular/cdk/portal';
import { _CdkPrivateStyleLoader } from '@angular/cdk/private';
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  Injectable,
  InjectionToken,
  Injector,
  ViewEncapsulation,
} from '@angular/core';
import { S84Button, S84IconButton } from '@xutyxd/shell-84/button';
import { S84Color, s84ColorClass, S84Intl } from '@xutyxd/shell-84/core';
import { S84Icon } from '@xutyxd/shell-84/icon';
import { Observable, Subject } from 'rxjs';

export interface S84SnackBarConfig<D = unknown> {
  /** Milliseconds before it hides itself. 0 keeps it until dismissed. Default 5000 (0 with an action). */
  duration?: number;
  /** LED color. Default `secondary`. */
  color?: S84Color;
  /** Leading icon. */
  icon?: string;
  /** Shows a close button. */
  dismissible?: boolean;
  politeness?: 'polite' | 'assertive' | 'off';
  horizontalPosition?: 'start' | 'center' | 'end';
  verticalPosition?: 'top' | 'bottom';
  panelClass?: string | string[];
  data?: D;
}

export interface S84SnackBarDismiss {
  dismissedByAction: boolean;
}

/** Data of a component opened with `openFromComponent`: `inject(S84_SNACK_BAR_DATA)`. */
export const S84_SNACK_BAR_DATA = new InjectionToken<any>('S84_SNACK_BAR_DATA');

/** App-wide defaults. */
export const S84_SNACK_BAR_DEFAULT_OPTIONS = new InjectionToken<S84SnackBarConfig>('S84_SNACK_BAR_DEFAULT_OPTIONS');

export class S84SnackBarRef<C = unknown> {
  /** The component instance, for `openFromComponent`. */
  instance!: C;
  private readonly afterDismissedSubject = new Subject<S84SnackBarDismiss>();
  private readonly actionSubject = new Subject<void>();
  private timer: ReturnType<typeof setTimeout> | undefined;
  private dismissedByAction = false;

  constructor(
    private readonly overlayRef: OverlayRef,
    readonly config: S84SnackBarConfig,
  ) {}

  dismiss(): void {
    clearTimeout(this.timer);
    if (!this.overlayRef.hasAttached()) return;
    this.overlayRef.dispose();
    this.afterDismissedSubject.next({ dismissedByAction: this.dismissedByAction });
    this.afterDismissedSubject.complete();
    this.actionSubject.complete();
  }

  dismissWithAction(): void {
    this.dismissedByAction = true;
    this.actionSubject.next();
    this.dismiss();
  }

  afterDismissed(): Observable<S84SnackBarDismiss> {
    return this.afterDismissedSubject;
  }

  onAction(): Observable<void> {
    return this.actionSubject;
  }

  /** @internal */
  startTimer(duration: number): void {
    clearTimeout(this.timer);
    if (duration > 0) this.timer = setTimeout(() => this.dismiss(), duration);
  }
}

interface SimpleSnackBarData {
  message: string;
  action?: string;
}

@Component({
  selector: 's84-simple-snack-bar',
  imports: [S84Button, S84IconButton, S84Icon],
  template: `
    @if (ref.config.icon) {
      <s84-icon class="s84-snack-bar__icon">{{ ref.config.icon }}</s84-icon>
    } @else {
      <span class="s84-snack-bar__led" aria-hidden="true"></span>
    }
    <span class="s84-snack-bar__message">{{ data.message }}</span>
    @if (data.action) {
      <button s84-button="text" size="sm" type="button" [color]="ref.config.color ?? 'secondary'"
        (click)="ref.dismissWithAction()">
        {{ data.action }}
      </button>
    }
    @if (ref.config.dismissible) {
      <button s84-icon-button="text" size="sm" type="button" [attr.aria-label]="intl.dismiss" (click)="ref.dismiss()">
        <s84-icon>close</s84-icon>
      </button>
    }
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 's84-simple-snack-bar' },
})
export class S84SimpleSnackBar {
  protected readonly intl = inject(S84Intl);
  protected readonly ref = inject(S84SnackBarRef);
  protected readonly data = inject<SimpleSnackBarData>(S84_SNACK_BAR_DATA);
}

/** Global snack bar styles; loaded once by `S84SnackBar`. */
@Component({
  template: '',
  styleUrl: 'snackbar.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  // Without it Angular takes every style loader for the same component, and only loads the first
  host: { 's84-snack-bar-styles': '' },
})
export class _S84SnackBarStyles {}

/**
 * Brief status messages at the edge of the screen. One at a time; a new one replaces the old.
 *
 *   inject(S84SnackBar).open('Session revoked', 'Undo', { color: 'error' }).onAction().subscribe(undo);
 */
@Injectable({ providedIn: 'root' })
export class S84SnackBar {
  private readonly injector = inject(Injector);
  private readonly live = inject(LiveAnnouncer);
  private readonly styleLoader = inject(_CdkPrivateStyleLoader);
  private readonly defaults = inject(S84_SNACK_BAR_DEFAULT_OPTIONS, { optional: true });
  private current: S84SnackBarRef | null = null;

  open(message: string, action?: string, config: S84SnackBarConfig = {}): S84SnackBarRef<S84SimpleSnackBar> {
    const merged = { ...this.defaults, ...config };
    const ref = this.attach(S84SimpleSnackBar, merged, { message, action } satisfies SimpleSnackBarData, !!action);
    if (merged.politeness !== 'off') {
      this.live.announce(action ? `${message} ${action}` : message, merged.politeness ?? 'polite');
    }
    return ref;
  }

  openFromComponent<C, D = unknown>(component: ComponentType<C>, config: S84SnackBarConfig<D> = {}): S84SnackBarRef<C> {
    return this.attach(component, { ...this.defaults, ...config }, config.data, false);
  }

  dismiss(): void {
    this.current?.dismiss();
  }

  private attach<C>(component: ComponentType<C>, config: S84SnackBarConfig, data: unknown, hasAction: boolean) {
    this.current?.dismiss();
    this.styleLoader.load(_S84SnackBarStyles);

    const horizontal = config.horizontalPosition ?? 'center';
    const vertical = config.verticalPosition ?? 'bottom';
    let position = createGlobalPositionStrategy(this.injector);
    position = vertical === 'top' ? position.top('16px') : position.bottom('16px');
    position =
      horizontal === 'center' ? position.centerHorizontally() : horizontal === 'start' ? position.left('16px') : position.right('16px');

    const overlayRef = createOverlayRef(this.injector, {
      positionStrategy: position,
      panelClass: ['s84-snack-bar', s84ColorClass(config.color ?? 'secondary'), ...[config.panelClass ?? []].flat()],
    });
    const ref = new S84SnackBarRef<C>(overlayRef, config);
    const injector = Injector.create({
      parent: this.injector,
      providers: [
        { provide: S84SnackBarRef, useValue: ref },
        { provide: S84_SNACK_BAR_DATA, useValue: data },
      ],
    });
    // Announced through LiveAnnouncer, so the panel itself stays silent.
    ref.instance = overlayRef.attach(new ComponentPortal(component, null, injector)).instance;

    ref.startTimer(config.duration ?? (hasAction ? 0 : 5000));
    ref.afterDismissed().subscribe(() => {
      if (this.current === ref) this.current = null;
    });
    this.current = ref;
    return ref;
  }
}
