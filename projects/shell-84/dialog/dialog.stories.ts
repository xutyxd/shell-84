import { Component, inject, signal } from '@angular/core';
import { S84BottomSheet } from '@xutyxd/shell-84/bottom-sheet';
import { S84Button } from '@xutyxd/shell-84/button';
import { S84_DIALOG, S84_DIALOG_DATA, S84Dialog, S84DialogRef } from '@xutyxd/shell-84/dialog';
import { S84_FORM_FIELD_DIRECTIVES } from '@xutyxd/shell-84/form-field';
import { S84Icon } from '@xutyxd/shell-84/icon';
import { S84Input } from '@xutyxd/shell-84/input';
import { S84_LIST } from '@xutyxd/shell-84/list';
import preview from '../.storybook/preview';

@Component({
  selector: 's84-rename-key-dialog',
  imports: [...S84_DIALOG, ...S84_FORM_FIELD_DIRECTIVES, S84Input, S84Button],
  template: `
    <s84-dialog-header>KEY-05 // Rename</s84-dialog-header>
    <div s84DialogContent>
      <h2 s84DialogTitle>Rename hardware key</h2>
      <s84-form-field>
        <s84-label>Key name</s84-label>
        <input s84Input #name [value]="data.name" />
      </s84-form-field>
    </div>
    <div s84DialogActions>
      <button s84-button s84DialogClose>Cancel</button>
      <button s84-button="filled" (click)="ref.close(name.value)">Save</button>
    </div>
  `,
})
class RenameKeyDialog {
  readonly data = inject<{ name: string }>(S84_DIALOG_DATA);
  readonly ref = inject<S84DialogRef<string>>(S84DialogRef);
}

@Component({
  selector: 's84-session-drawer',
  imports: [...S84_DIALOG, ...S84_LIST, S84Button, S84Icon],
  template: `
    <s84-dialog-header>SES-04 // Session detail</s84-dialog-header>
    <div s84DialogContent>
      <h2 s84DialogTitle>ses_3a71b92f</h2>
      <s84-list dense>
        <s84-list-item><span s84ListItemOverline>Device</span><span s84ListItemTitle>iOS 18.1 · Safari</span></s84-list-item>
        <s84-list-item><span s84ListItemOverline>Location</span><span s84ListItemTitle>Osaka, JP</span></s84-list-item>
        <s84-list-item><span s84ListItemOverline>Issued</span><span s84ListItemTitle>2026-12-18 09:42</span></s84-list-item>
        <s84-list-item><span s84ListItemOverline>Factors</span><span s84ListItemTitle>password · totp</span></s84-list-item>
      </s84-list>
    </div>
    <div s84DialogActions>
      <button s84-button s84DialogClose>Close</button>
      <button s84-button="tonal" color="error"><s84-icon>logout</s84-icon> Revoke</button>
    </div>
  `,
})
class SessionDrawer {}

@Component({
  selector: 's84-share-sheet',
  imports: [...S84_DIALOG, ...S84_LIST, S84Icon],
  template: `
    <s84-dialog-header>SHARE // Recovery kit</s84-dialog-header>
    <s84-nav-list>
      <button s84-list-item s84DialogClose><s84-icon s84ListItemIcon>download</s84-icon><span s84ListItemTitle>Download as .txt</span></button>
      <button s84-list-item s84DialogClose><s84-icon s84ListItemIcon>print</s84-icon><span s84ListItemTitle>Print</span></button>
      <button s84-list-item s84DialogClose><s84-icon s84ListItemIcon>content_copy</s84-icon><span s84ListItemTitle>Copy to clipboard</span></button>
    </s84-nav-list>
  `,
})
class ShareSheet {}

@Component({
  selector: 's84-dialog-demo',
  imports: [S84Button, S84Icon],
  template: `
    <div class="s84-story-stack">
      <div class="s84-story-row">
        <button s84-button (click)="rename()">Standard dialog</button>
        <button s84-button="tonal" color="error" (click)="revoke()">Confirm (alert)</button>
        <button s84-button (click)="drawer()"><s84-icon>right_panel_open</s84-icon> Drawer</button>
        <button s84-button (click)="sheet()">Bottom sheet</button>
      </div>
      <span class="s84-code-sm">result: {{ result() }}</span>
    </div>
  `,
})
class DialogDemo {
  private readonly dialog = inject(S84Dialog);
  private readonly bottomSheet = inject(S84BottomSheet);
  readonly result = signal('—');

  rename(): void {
    this.dialog
      .open<string>(RenameKeyDialog, { data: { name: 'YubiKey 5C NFC' } })
      .closed.subscribe((name) => this.result.set(name ?? 'cancelled'));
  }

  revoke(): void {
    this.dialog
      .confirm({
        label: 'WARN // Session revoke',
        title: 'Revoke Tokyo deck session?',
        message: 'Session ses_9f42a81c will be terminated immediately.',
        cancelText: 'Keep active',
        confirmText: 'Revoke session',
      })
      .subscribe((ok) => this.result.set(ok ? 'revoked' : 'kept'));
  }

  drawer(): void {
    this.dialog.open(SessionDrawer, { variant: 'drawer' });
  }

  sheet(): void {
    this.bottomSheet.open(ShareSheet, { ariaLabel: 'Share' });
  }
}

const meta = preview.meta({
  title: 'Components/Dialog',
  parameters: {
    docs: {
      description: {
        component:
          'Cartridge modals on `@angular/cdk/dialog`. `S84Dialog.open(component, { variant, data })` with ' +
          '`standard`, `alert`, `drawer` and `sheet` variants; `confirm()` for quick confirmations. ' +
          'Parts: `s84-dialog-header`, `[s84DialogTitle]`, `[s84DialogContent]`, `[s84DialogActions]`, ' +
          '`[s84DialogClose]`. Import from `@xutyxd/shell-84/dialog` (and `@xutyxd/shell-84/bottom-sheet`).',
      },
    },
  },
});

export const Variants = meta.story({
  render: () => ({ moduleMetadata: { imports: [DialogDemo] }, template: '<s84-dialog-demo />' }),
});
