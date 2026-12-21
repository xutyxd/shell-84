import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { ComponentType } from '@angular/cdk/portal';
import { inject, Injectable, InjectionToken, TemplateRef } from '@angular/core';
import { S84Dialog, S84DialogConfig } from '@xutyxd/shell-84/dialog';

/** Reference to an open bottom sheet: `inject(S84BottomSheetRef)`. */
export { DialogRef as S84BottomSheetRef } from '@angular/cdk/dialog';

/** Data passed with `config.data`: `inject(S84_BOTTOM_SHEET_DATA)`. */
export const S84_BOTTOM_SHEET_DATA: InjectionToken<any> = DIALOG_DATA;

export type S84BottomSheetConfig<D = unknown> = Omit<S84DialogConfig<D>, 'variant' | 'position'>;

/**
 * Panel that slides up from the bottom edge, for short action lists on small screens.
 * Use the dialog parts (`s84-dialog-header`, `s84DialogContent`…) inside it.
 */
@Injectable({ providedIn: 'root' })
export class S84BottomSheet {
  private readonly dialog = inject(S84Dialog);

  open<R = unknown, D = unknown, C = unknown>(
    content: ComponentType<C> | TemplateRef<C>,
    config: S84BottomSheetConfig<D> = {},
  ): DialogRef<R, C> {
    return this.dialog.open<R, D, C>(content, { ...config, variant: 'sheet' });
  }
}
