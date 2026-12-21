import { _IdGenerator } from '@angular/cdk/a11y';
import { CdkAccordion, CdkAccordionItem } from '@angular/cdk/accordion';
import { NgTemplateOutlet } from '@angular/common';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  contentChild,
  Directive,
  inject,
  input,
  signal,
  TemplateRef,
  ViewEncapsulation,
} from '@angular/core';
import { S84Icon } from '@xutyxd/shell-84/icon';

/** Groups expansion panels. With `multi`, several can be open at once. */
@Directive({
  selector: 's84-accordion',
  exportAs: 's84Accordion',
  hostDirectives: [{ directive: CdkAccordion, inputs: ['multi'] }],
  host: { class: 's84-accordion' },
})
export class S84Accordion {
  readonly accordion = inject(CdkAccordion);

  openAll(): void {
    this.accordion.openAll();
  }

  closeAll(): void {
    this.accordion.closeAll();
  }
}

/** Content rendered only when the panel first opens: `<ng-template s84ExpansionPanelContent>`. */
@Directive({ selector: 'ng-template[s84ExpansionPanelContent]' })
export class S84ExpansionPanelContent {
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);
}

/** Panel title inside the header. */
@Directive({ selector: 's84-panel-title', host: { class: 's84-expansion-panel__title' } })
export class S84PanelTitle {}

/** Secondary text inside the header, after the title. */
@Directive({ selector: 's84-panel-description', host: { class: 's84-expansion-panel__description' } })
export class S84PanelDescription {}

/** Buttons at the bottom of an open panel. */
@Directive({ selector: 's84-action-row', host: { class: 's84-expansion-panel__actions' } })
export class S84ActionRow {}

/**
 * Collapsible panel.
 *
 *   <s84-expansion-panel>
 *     <s84-expansion-panel-header>
 *       <s84-panel-title>Recovery codes</s84-panel-title>
 *       <s84-panel-description>8 of 10 left</s84-panel-description>
 *     </s84-expansion-panel-header>
 *     …
 *   </s84-expansion-panel>
 */
@Component({
  selector: 's84-expansion-panel',
  exportAs: 's84ExpansionPanel',
  imports: [NgTemplateOutlet],
  template: `
    <ng-content select="s84-expansion-panel-header" />
    <div
      class="s84-expansion-panel__body"
      role="region"
      [id]="bodyId"
      [attr.aria-labelledby]="headerId"
      [attr.inert]="item.expanded ? null : ''"
    >
      <div class="s84-expansion-panel__clip">
        <div class="s84-expansion-panel__content">
          <ng-content />
          @if (lazyContent(); as lazy) {
            @if (rendered()) {
              <ng-container [ngTemplateOutlet]="lazy.template" />
            }
          }
        </div>
        <ng-content select="s84-action-row" />
      </div>
    </div>
  `,
  styleUrl: 'expansion.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [
    {
      directive: CdkAccordionItem,
      inputs: ['expanded', 'disabled'],
      outputs: ['opened', 'closed', 'expandedChange'],
    },
  ],
  host: {
    class: 's84-expansion-panel',
    '[class.s84-expansion-panel--expanded]': 'item.expanded',
    '[class.s84-expansion-panel--disabled]': 'item.disabled',
    '[class.s84-expansion-panel--flat]': 'flat()',
  },
})
export class S84ExpansionPanel {
  readonly item = inject(CdkAccordionItem);
  private readonly ids = inject(_IdGenerator);
  readonly headerId = this.ids.getId('s84-expansion-header-');
  readonly bodyId = this.ids.getId('s84-expansion-body-');
  /** No raised shadow when open, for panels inside cards. */
  readonly flat = input(false, { transform: booleanAttribute });
  /** Hides the chevron. */
  readonly hideToggle = input(false, { transform: booleanAttribute });

  protected readonly lazyContent = contentChild(S84ExpansionPanelContent);
  protected readonly rendered = signal(false);

  constructor() {
    const markRendered = () => this.rendered.set(true);
    this.item.opened.subscribe(markRendered);
    queueMicrotask(() => this.item.expanded && markRendered());
  }

  open(): void {
    this.item.open();
  }

  close(): void {
    this.item.close();
  }

  toggle(): void {
    this.item.toggle();
  }
}

/** Clickable header row of an `s84-expansion-panel`. */
@Component({
  selector: 's84-expansion-panel-header',
  imports: [S84Icon],
  template: `
    <span class="s84-expansion-panel__header-content">
      <ng-content select="s84-panel-title" />
      <ng-content select="s84-panel-description" />
      <ng-content />
    </span>
    @if (!panel.hideToggle()) {
      <s84-icon class="s84-expansion-panel__chevron" [size]="20">expand_more</s84-icon>
    }
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 's84-expansion-panel__header',
    role: 'button',
    '[id]': 'panel.headerId',
    '[attr.tabindex]': 'panel.item.disabled ? -1 : 0',
    '[attr.aria-expanded]': 'panel.item.expanded',
    '[attr.aria-controls]': 'panel.bodyId',
    '[attr.aria-disabled]': 'panel.item.disabled',
    '(click)': 'toggle()',
    '(keydown.enter)': 'toggle($event)',
    '(keydown.space)': 'toggle($event)',
  },
})
export class S84ExpansionPanelHeader {
  protected readonly panel = inject(S84ExpansionPanel);

  protected toggle(event?: Event): void {
    event?.preventDefault();
    if (!this.panel.item.disabled) this.panel.toggle();
  }
}

export const S84_EXPANSION = [
  S84Accordion,
  S84ExpansionPanel,
  S84ExpansionPanelHeader,
  S84ExpansionPanelContent,
  S84PanelTitle,
  S84PanelDescription,
  S84ActionRow,
] as const;
