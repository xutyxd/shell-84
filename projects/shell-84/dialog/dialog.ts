import { _IdGenerator } from '@angular/cdk/a11y';
import { CdkDialogContainer, Dialog, DIALOG_DATA, DialogConfig, DialogRef } from '@angular/cdk/dialog';
import { createGlobalPositionStrategy } from '@angular/cdk/overlay';
import { _CdkPrivateStyleLoader } from '@angular/cdk/private';
import { ComponentType } from '@angular/cdk/portal';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  Directive,
  inject,
  Injectable,
  InjectionToken,
  Injector,
  input,
  OnDestroy,
  OnInit,
  TemplateRef,
  ViewEncapsulation,
} from '@angular/core';
import { S84Button, S84IconButton } from '@xutyxd/shell-84/button';
import { S84Color, s84ColorClass, S84Intl } from '@xutyxd/shell-84/core';
import { S84Icon } from '@xutyxd/shell-84/icon';
import { map, Observable } from 'rxjs';

/** Reference to an open dialog: `inject(S84DialogRef)` inside dialog content. */
export { DialogRef as S84DialogRef } from '@angular/cdk/dialog';

/** Data passed with `config.data`: `inject(S84_DIALOG_DATA)`. */
export const S84_DIALOG_DATA: InjectionToken<any> = DIALOG_DATA;

/**
 * `standard` centred card, `alert` centred confirmation (role alertdialog),
 * `drawer` full-height side panel, `sheet` bottom sheet.
 */
export type S84DialogVariant = 'standard' | 'alert' | 'drawer' | 'sheet';

export interface S84DialogConfig<D = unknown> extends Omit<DialogConfig<D, DialogRef<unknown, unknown>>, 'container'> {
  variant?: S84DialogVariant;
  /** Drawer side. */
  position?: 'start' | 'end';
}

/** App-wide defaults for every dialog. */
export const S84_DIALOG_DEFAULT_OPTIONS = new InjectionToken<S84DialogConfig>('S84_DIALOG_DEFAULT_OPTIONS');

const WIDTHS: Record<S84DialogVariant, string> = {
  standard: '520px',
  alert: '440px',
  drawer: '420px',
  sheet: '100%',
};

/** Global styles for dialog panels; loaded once by `S84Dialog`. */
@Component({
  template: '',
  styleUrl: 'dialog.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  // Without it Angular takes every style loader for the same component, and only loads the first
  host: { 's84-dialog-styles': '' },
})
export class _S84DialogStyles {}

/**
 * Opens modal dialogs, drawers and bottom sheets, built on `@angular/cdk/dialog`.
 *
 *   const ref = inject(S84Dialog).open(RenameKeyDialog, { data: { key } });
 *   ref.closed.subscribe((name) => …);
 */
@Injectable({ providedIn: 'root' })
export class S84Dialog {
  private readonly dialog = inject(Dialog);
  private readonly injector = inject(Injector);
  private readonly defaults = inject(S84_DIALOG_DEFAULT_OPTIONS, { optional: true });
  private readonly styleLoader = inject(_CdkPrivateStyleLoader);

  get openDialogs(): readonly DialogRef<unknown, unknown>[] {
    return this.dialog.openDialogs;
  }

  open<R = unknown, D = unknown, C = unknown>(
    content: ComponentType<C> | TemplateRef<C>,
    config: S84DialogConfig<D> = {},
  ): DialogRef<R, C> {
    this.styleLoader.load(_S84DialogStyles);
    const merged = { ...this.defaults, ...config } as S84DialogConfig<D>;
    const variant = merged.variant ?? 'standard';
    const position = merged.position ?? 'end';
    const panelClass = [
      's84-dialog-panel',
      `s84-dialog-panel--${variant}`,
      ...(variant === 'drawer' ? [`s84-dialog-panel--${position}`] : []),
      ...[merged.panelClass ?? []].flat(),
    ];

    let positionStrategy = merged.positionStrategy;
    if (!positionStrategy && variant === 'drawer') {
      const strategy = createGlobalPositionStrategy(this.injector).top('0');
      positionStrategy = position === 'end' ? strategy.right('0') : strategy.left('0');
    } else if (!positionStrategy && variant === 'sheet') {
      positionStrategy = createGlobalPositionStrategy(this.injector).bottom('0').centerHorizontally();
    }

    return this.dialog.open<R, D, C>(content, {
      ...merged,
      role: merged.role ?? (variant === 'alert' ? 'alertdialog' : 'dialog'),
      width: merged.width ?? WIDTHS[variant],
      maxWidth: merged.maxWidth ?? (variant === 'sheet' ? '640px' : 'calc(100vw - 32px)'),
      height: merged.height ?? (variant === 'drawer' ? '100%' : undefined),
      maxHeight: merged.maxHeight ?? (variant === 'drawer' ? '100%' : 'calc(100vh - 32px)'),
      autoFocus: merged.autoFocus ?? (variant === 'alert' ? 'first-tabbable' : 'first-heading'),
      backdropClass: merged.backdropClass ?? 's84-overlay-scrim',
      panelClass,
      positionStrategy,
    } as DialogConfig<D, DialogRef<R, C>>);
  }

  /**
   * Opens a ready-made confirmation. Emits true when confirmed, false otherwise.
   *
   *   dialog.confirm({ label: 'Warn // Session revoke', title: 'Revoke Tokyo session?',
   *                    message: 'It ends immediately.', confirmText: 'Revoke session', color: 'error' })
   */
  confirm(options: S84ConfirmOptions): Observable<boolean> {
    return this.open<boolean, S84ConfirmOptions>(S84ConfirmDialog, {
      variant: 'alert',
      data: options,
      disableClose: options.disableClose,
    }).closed.pipe(map((result) => result === true));
  }

  closeAll(): void {
    this.dialog.closeAll();
  }
}

/**
 * Colored strip at the top of a dialog with a silkscreen label and a close button.
 *
 *   <s84-dialog-header color="error">Warn // Session revoke</s84-dialog-header>
 */
@Component({
  selector: 's84-dialog-header',
  imports: [S84IconButton, S84Icon],
  template: `
    <span class="s84-dialog__label"><ng-content /></span>
    @if (closable()) {
      <button
        s84-icon-button="text"
        size="sm"
        type="button"
        class="s84-dialog__close"
        [attr.aria-label]="intl.close"
        (click)="ref?.close()"
      >
        <s84-icon>close</s84-icon>
      </button>
    }
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': 'classes()' },
})
export class S84DialogHeader {
  protected readonly intl = inject(S84Intl);
  protected readonly ref = inject(DialogRef, { optional: true });
  readonly color = input<S84Color | null>(null);
  readonly closable = input(true, { transform: booleanAttribute });
  protected readonly classes = computed(
    () => `s84-dialog__header ${this.color() ? 's84-dialog__header--colored ' + s84ColorClass(this.color()) : ''}`,
  );
}

/** Dialog heading; labels the dialog for screen readers. */
@Directive({
  selector: '[s84DialogTitle]',
  exportAs: 's84DialogTitle',
  host: { class: 's84-dialog__title', '[id]': 'id()' },
})
export class S84DialogTitle implements OnInit, OnDestroy {
  readonly id = input(inject(_IdGenerator).getId('s84-dialog-title-'));
  private readonly ref = inject(DialogRef, { optional: true });

  ngOnInit(): void {
    // Deferred, so the change does not land in the middle of a check. The container marks itself dirty.
    queueMicrotask(() => this.container?._addAriaLabelledBy(this.id()));
  }

  ngOnDestroy(): void {
    this.container?._removeAriaLabelledBy(this.id());
  }

  private get container(): CdkDialogContainer | undefined {
    return this.ref?.containerInstance as CdkDialogContainer | undefined;
  }
}

/** Scrollable body of a dialog. */
@Directive({
  selector: '[s84DialogContent], s84-dialog-content',
  host: { class: 's84-dialog__content' },
})
export class S84DialogContent {}

/** Footer with the dialog buttons. */
@Directive({
  selector: '[s84DialogActions], s84-dialog-actions',
  host: {
    class: 's84-dialog__actions',
    '[class.s84-dialog__actions--start]': 'align() === "start"',
    '[class.s84-dialog__actions--center]': 'align() === "center"',
  },
})
export class S84DialogActions {
  readonly align = input<'start' | 'center' | 'end'>('end');
}

/** Closes the dialog with an optional result: `<button s84-button [s84DialogClose]="true">`. */
@Directive({
  selector: '[s84DialogClose]',
  exportAs: 's84DialogClose',
  host: { '(click)': 'close()', '[attr.type]': 'type()' },
})
export class S84DialogClose {
  private readonly ref = inject(DialogRef, { optional: true });
  readonly result = input<unknown>(undefined, { alias: 's84DialogClose' });
  readonly type = input<'submit' | 'button' | 'reset'>('button');

  protected close(): void {
    this.ref?.close(this.result());
  }
}

export interface S84ConfirmOptions {
  title: string;
  message?: string;
  /** Silkscreen label in the header strip. */
  label?: string;
  confirmText?: string;
  cancelText?: string;
  /** Header and confirm button color. Default `error`. */
  color?: S84Color;
  disableClose?: boolean;
}

@Component({
  selector: 's84-confirm-dialog',
  imports: [S84DialogHeader, S84DialogTitle, S84DialogContent, S84DialogActions, S84DialogClose, S84Button],
  template: `
    @if (data.label) {
      <s84-dialog-header [color]="color">{{ data.label }}</s84-dialog-header>
    }
    <div s84DialogContent>
      <h2 s84DialogTitle>{{ data.title }}</h2>
      @if (data.message) {
        <p class="s84-dialog__message">{{ data.message }}</p>
      }
    </div>
    <div s84DialogActions>
      <button s84-button="keycap" [s84DialogClose]="false">{{ data.cancelText ?? 'Cancel' }}</button>
      <button s84-button="tonal" [color]="color" [s84DialogClose]="true">{{ data.confirmText ?? 'Confirm' }}</button>
    </div>
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class S84ConfirmDialog {
  protected readonly data = inject<S84ConfirmOptions>(DIALOG_DATA);
  protected readonly color = this.data.color ?? 'error';
}

export const S84_DIALOG = [
  S84DialogHeader,
  S84DialogTitle,
  S84DialogContent,
  S84DialogActions,
  S84DialogClose,
] as const;
