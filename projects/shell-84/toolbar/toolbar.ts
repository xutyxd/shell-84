import { ChangeDetectionStrategy, Component, Directive, input, ViewEncapsulation } from '@angular/core';

/**
 * Hardware top bar.
 *
 *   <s84-toolbar>
 *     <span s84ToolbarBrand>Bia</span>
 *     <span class="s84-silkscreen">SYS.01 // AUTH</span>
 *     <span s84ToolbarSpacer></span>
 *     <button s84-button size="sm" mono>Sign out</button>
 *   </s84-toolbar>
 */
@Component({
  selector: 's84-toolbar',
  exportAs: 's84Toolbar',
  template: `
    <div class="s84-toolbar__inner"><ng-content /></div>
    <ng-content select="s84-toolbar-row" />
  `,
  styleUrl: 'toolbar.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 's84-toolbar',
    '[class.s84-toolbar--footer]': 'position() === "bottom"',
    '[style.--s84-toolbar-max-width]': 'maxWidth()',
  },
})
export class S84Toolbar {
  /** `bottom` draws the seam on top, for console footers. */
  readonly position = input<'top' | 'bottom'>('top');
  /** Max width of the centered content, e.g. `1040px`. `none` spans the full width. */
  readonly maxWidth = input('none');
}

/** Additional row inside a toolbar. */
@Directive({ selector: 's84-toolbar-row', host: { class: 's84-toolbar__inner s84-toolbar-row' } })
export class S84ToolbarRow {}

/** Pushes the following items to the end. */
@Directive({ selector: '[s84ToolbarSpacer]', host: { class: 's84-toolbar-spacer' } })
export class S84ToolbarSpacer {}

/** Product name set in the display face. */
@Directive({ selector: '[s84ToolbarBrand]', host: { class: 's84-toolbar-brand' } })
export class S84ToolbarBrand {}

export const S84_TOOLBAR = [S84Toolbar, S84ToolbarRow, S84ToolbarSpacer, S84ToolbarBrand] as const;
