import { _IdGenerator, FocusableOption, FocusKeyManager } from '@angular/cdk/a11y';
import { ENTER, hasModifierKey, SPACE } from '@angular/cdk/keycodes';
import { NgTemplateOutlet } from '@angular/common';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  contentChildren,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  Injector,
  input,
  model,
  output,
  TemplateRef,
  viewChild,
  viewChildren,
  ViewEncapsulation,
} from '@angular/core';

/** Custom label content: `<ng-template s84TabLabel><s84-icon>key</s84-icon> Passkeys</ng-template>`. */
@Directive({ selector: 'ng-template[s84TabLabel]' })
export class S84TabLabel {
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);
}

/** Lazily rendered tab content: `<ng-template s84TabContent>…</ng-template>`. */
@Directive({ selector: 'ng-template[s84TabContent]' })
export class S84TabContent {
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);
}

/** One tab of a `s84-tab-group`. */
@Component({
  selector: 's84-tab',
  exportAs: 's84Tab',
  template: '<ng-template><ng-content /></ng-template>',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class S84Tab {
  readonly label = input('');
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly ariaLabel = input<string | null>(null, { alias: 'aria-label' });
  readonly labelTemplate = contentChild(S84TabLabel);
  readonly lazyContent = contentChild(S84TabContent);
  readonly implicitContent = viewChild.required(TemplateRef);
  readonly content = computed(() => this.lazyContent()?.template ?? this.implicitContent());
}

/** Focusable header button, used by the keyboard manager. */
@Directive({ selector: '[s84TabHeader]' })
export class S84TabHeader implements FocusableOption {
  readonly element = inject<ElementRef<HTMLButtonElement>>(ElementRef);
  readonly tabDisabled = input(false, { alias: 's84TabHeader' });
  get disabled(): boolean {
    return this.tabDisabled();
  }
  focus(): void {
    this.element.nativeElement.focus();
  }
}

export class S84TabChangeEvent {
  constructor(
    readonly index: number,
    readonly tab: S84Tab,
  ) {}
}

/**
 * Deck tabs: the selected tab is a raised keycap, the others sit in the well.
 *
 *   <s84-tab-group [(selectedIndex)]="section">
 *     <span s84TabGroupAside class="s84-code-sm">AAL2 VERIFIED</span>
 *     <s84-tab label="01 // Security & sessions">…</s84-tab>
 *     <s84-tab label="02 // Profile traits">…</s84-tab>
 *   </s84-tab-group>
 */
@Component({
  selector: 's84-tab-group',
  exportAs: 's84TabGroup',
  imports: [NgTemplateOutlet, S84TabHeader],
  template: `
    <div class="s84-tab-group__bar">
      <div class="s84-tab-group__list" role="tablist" [attr.aria-label]="ariaLabel()" (keydown)="onKeydown($event)">
        @for (tab of tabs(); track tab) {
          <button
            type="button"
            role="tab"
            class="s84-tab-group__tab"
            [s84TabHeader]="tab.disabled()"
            [id]="tabId($index)"
            [class.s84-tab-group__tab--active]="$index === selectedIndex()"
            [attr.aria-selected]="$index === selectedIndex()"
            [attr.aria-controls]="panelId($index)"
            [attr.aria-label]="tab.ariaLabel()"
            [attr.aria-disabled]="tab.disabled() || null"
            [attr.tabindex]="$index === focusIndex() ? 0 : -1"
            (click)="select($index)"
            (focus)="focusIndexChange($index)"
          >
            @if (tab.labelTemplate(); as label) {
              <ng-container [ngTemplateOutlet]="label.template" />
            } @else {
              {{ tab.label() }}
            }
          </button>
        }
      </div>
      <ng-content select="[s84TabGroupAside]" />
    </div>
    @for (tab of tabs(); track tab) {
      @if ($index === selectedIndex()) {
        <div
          class="s84-tab-group__panel"
          role="tabpanel"
          tabindex="0"
          [id]="panelId($index)"
          [attr.aria-labelledby]="tabId($index)"
        >
          <ng-container [ngTemplateOutlet]="tab.content()" />
        </div>
      }
    }
  `,
  styleUrl: 'tabs.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 's84-tab-group',
    '[class.s84-tab-group--stretch]': 'stretch()',
  },
})
export class S84TabGroup {
  private readonly injector = inject(Injector);
  private readonly baseId = inject(_IdGenerator).getId('s84-tab-group-');

  readonly selectedIndex = model(0);
  /** Tabs share the full width of the bar. */
  readonly stretch = input(false, { transform: booleanAttribute });
  readonly ariaLabel = input<string | null>(null, { alias: 'aria-label' });
  readonly selectedTabChange = output<S84TabChangeEvent>();

  readonly tabs = contentChildren(S84Tab);
  private readonly headers = viewChildren(S84TabHeader);
  protected readonly focusIndex = computed(() => this.selectedIndex());

  private readonly keyManager = new FocusKeyManager(this.headers, this.injector)
    .withHorizontalOrientation('ltr')
    .withHomeAndEnd()
    .withWrap();

  constructor() {
    inject(DestroyRef).onDestroy(() => this.keyManager.destroy());
  }

  select(index: number): void {
    const tab = this.tabs()[index];
    if (!tab || tab.disabled() || index === this.selectedIndex()) return;
    this.selectedIndex.set(index);
    this.selectedTabChange.emit(new S84TabChangeEvent(index, tab));
  }

  protected tabId(index: number): string {
    return `${this.baseId}-tab-${index}`;
  }

  protected panelId(index: number): string {
    return `${this.baseId}-panel-${index}`;
  }

  protected focusIndexChange(index: number): void {
    this.keyManager.updateActiveItem(index);
  }

  protected onKeydown(event: KeyboardEvent): void {
    if ((event.keyCode === ENTER || event.keyCode === SPACE) && !hasModifierKey(event)) {
      const index = this.keyManager.activeItemIndex;
      if (index != null && index >= 0) {
        event.preventDefault();
        this.select(index);
      }
      return;
    }
    this.keyManager.onKeydown(event);
  }
}

/**
 * Tab-styled navigation for routes.
 *
 *   <nav s84-tab-nav-bar aria-label="Account">
 *     <a s84-tab-link routerLink="security" routerLinkActive #rla="routerLinkActive" [active]="rla.isActive">Security</a>
 *   </nav>
 */
@Component({
  selector: 'nav[s84-tab-nav-bar]',
  exportAs: 's84TabNavBar',
  template: '<div class="s84-tab-group__list"><ng-content /></div><ng-content select="[s84TabGroupAside]" />',
  styleUrl: 'tabs.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 's84-tab-group__bar s84-tab-nav-bar' },
})
export class S84TabNavBar {}

@Directive({
  selector: 'a[s84-tab-link]',
  exportAs: 's84TabLink',
  host: {
    class: 's84-tab-group__tab',
    '[class.s84-tab-group__tab--active]': 'active()',
    '[attr.aria-current]': 'active() ? "page" : null',
    '[attr.aria-disabled]': 'disabled() || null',
    '[attr.tabindex]': 'disabled() ? -1 : null',
  },
})
export class S84TabLink {
  readonly active = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
}

export const S84_TABS = [S84TabGroup, S84Tab, S84TabLabel, S84TabContent, S84TabNavBar, S84TabLink] as const;
