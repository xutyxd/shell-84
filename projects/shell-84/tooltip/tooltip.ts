import { AriaDescriber, FocusMonitor } from '@angular/cdk/a11y';
import { Directionality } from '@angular/cdk/bidi';
import { ESCAPE, hasModifierKey } from '@angular/cdk/keycodes';
import {
  ConnectedPosition,
  createFlexibleConnectedPositionStrategy,
  createOverlayRef,
  createRepositionScrollStrategy,
  OverlayRef,
} from '@angular/cdk/overlay';
import { ComponentPortal } from '@angular/cdk/portal';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
  numberAttribute,
  signal,
  ViewEncapsulation,
} from '@angular/core';

export type S84TooltipPosition = 'above' | 'below' | 'left' | 'right' | 'before' | 'after';

@Component({
  selector: 's84-tooltip',
  template: '{{ message() }}',
  styleUrl: 'tooltip.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 's84-tooltip', 'aria-hidden': 'true', '[class]': 'panelClass()' },
})
export class S84TooltipPanel {
  readonly message = signal('');
  readonly panelClass = signal('');
}

/**
 * Short label shown on hover and keyboard focus. Also set as the element's accessible description.
 *
 *   <button s84-icon-button aria-label="Copy" s84Tooltip="Copy to clipboard">…</button>
 */
@Directive({
  selector: '[s84Tooltip]',
  exportAs: 's84Tooltip',
  host: {
    class: 's84-tooltip-trigger',
    '(mouseenter)': 'show()',
    '(mouseleave)': 'hide()',
    '(keydown)': 'onKeydown($event)',
  },
})
export class S84Tooltip {
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);
  private readonly describer = inject(AriaDescriber);
  private readonly dir = inject(Directionality, { optional: true });

  readonly message = input('', { alias: 's84Tooltip' });
  readonly position = input<S84TooltipPosition>('above', { alias: 's84TooltipPosition' });
  readonly disabled = input(false, { alias: 's84TooltipDisabled', transform: booleanAttribute });
  readonly showDelay = input(300, { alias: 's84TooltipShowDelay', transform: numberAttribute });
  readonly hideDelay = input(0, { alias: 's84TooltipHideDelay', transform: numberAttribute });
  readonly tooltipClass = input('', { alias: 's84TooltipClass' });

  private overlayRef: OverlayRef | null = null;
  private panel: S84TooltipPanel | null = null;
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    const focusMonitor = inject(FocusMonitor);
    const focusSub = focusMonitor.monitor(this.element).subscribe((origin) => {
      if (origin === 'keyboard') this.show(0);
      else if (!origin) this.hide(0);
    });

    let described = '';
    effect(() => {
      const message = this.message().trim();
      const host = this.element.nativeElement;
      if (described) this.describer.removeDescription(host, described);
      if (message && !this.disabled()) this.describer.describe(host, message);
      described = message;
      if (this.panel) this.panel.message.set(message);
      if (!message || this.disabled()) this.hide(0);
    });

    inject(DestroyRef).onDestroy(() => {
      clearTimeout(this.timer);
      focusSub.unsubscribe();
      focusMonitor.stopMonitoring(this.element);
      if (described) this.describer.removeDescription(this.element.nativeElement, described);
      this.overlayRef?.dispose();
    });
  }

  show(delay = this.showDelay()): void {
    if (this.disabled() || !this.message().trim()) return;
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.attach(), delay);
  }

  hide(delay = this.hideDelay()): void {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.overlayRef?.detach(), delay);
  }

  toggle(): void {
    if (this.overlayRef?.hasAttached()) this.hide(0);
    else this.show(0);
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (event.keyCode === ESCAPE && !hasModifierKey(event) && this.overlayRef?.hasAttached()) {
      event.preventDefault();
      event.stopPropagation();
      this.hide(0);
    }
  }

  private attach(): void {
    const overlay = (this.overlayRef ??= createOverlayRef(this.injector, {
      positionStrategy: createFlexibleConnectedPositionStrategy(this.injector, this.element)
        .withFlexibleDimensions(false)
        .withViewportMargin(8),
      scrollStrategy: createRepositionScrollStrategy(this.injector, { scrollThrottle: 20 }),
      panelClass: 's84-tooltip-pane',
    }));
    (overlay.getConfig().positionStrategy as ReturnType<typeof createFlexibleConnectedPositionStrategy>)
      .withPositions(this.positions());
    if (!overlay.hasAttached()) {
      this.panel = overlay.attach(new ComponentPortal(S84TooltipPanel)).instance;
    }
    this.panel!.message.set(this.message().trim());
    this.panel!.panelClass.set(`s84-tooltip ${this.tooltipClass()}`);
    overlay.updatePosition();
  }

  private positions(): ConnectedPosition[] {
    const rtl = this.dir?.value === 'rtl';
    const gap = 6;
    const above: ConnectedPosition = { originX: 'center', originY: 'top', overlayX: 'center', overlayY: 'bottom', offsetY: -gap };
    const below: ConnectedPosition = { originX: 'center', originY: 'bottom', overlayX: 'center', overlayY: 'top', offsetY: gap };
    const left: ConnectedPosition = { originX: 'start', originY: 'center', overlayX: 'end', overlayY: 'center', offsetX: -gap };
    const right: ConnectedPosition = { originX: 'end', originY: 'center', overlayX: 'start', overlayY: 'center', offsetX: gap };
    const physicalLeft = rtl ? right : left;
    const physicalRight = rtl ? left : right;
    switch (this.position()) {
      case 'below':
        return [below, above];
      case 'left':
        return [physicalLeft, physicalRight];
      case 'right':
        return [physicalRight, physicalLeft];
      case 'before':
        return [left, right];
      case 'after':
        return [right, left];
      default:
        return [above, below];
    }
  }
}
