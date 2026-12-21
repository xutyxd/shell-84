import { Component, inject } from '@angular/core';
import { S84Button } from '@xutyxd/shell-84/button';
import { S84SnackBar } from '@xutyxd/shell-84/snackbar';
import preview from '../.storybook/preview';

@Component({
  selector: 's84-snack-bar-demo',
  imports: [S84Button],
  template: `
    <div class="s84-story-row">
      <button s84-button (click)="saved()">Saved</button>
      <button s84-button="tonal" color="error" (click)="revoked()">Revoke with undo</button>
      <button s84-button (click)="sticky()">Sticky, top end</button>
    </div>
  `,
})
class SnackBarDemo {
  private readonly snackBar = inject(S84SnackBar);

  saved(): void {
    this.snackBar.open('Profile traits saved', undefined, { color: 'primary', icon: 'check_circle' });
  }

  revoked(): void {
    const ref = this.snackBar.open('Session ses_3a71b92f revoked', 'Undo', { color: 'error', duration: 6000 });
    ref.onAction().subscribe(() => this.snackBar.open('Session restored', undefined, { color: 'primary' }));
  }

  sticky(): void {
    this.snackBar.open('New sign-in from Osaka, JP', undefined, {
      duration: 0,
      dismissible: true,
      color: 'tertiary',
      horizontalPosition: 'end',
      verticalPosition: 'top',
    });
  }
}

const meta = preview.meta({
  title: 'Components/Snack bar',
  parameters: {
    docs: {
      description: {
        component:
          'Brief messages at the edge of the screen, announced to screen readers. ' +
          '`inject(S84SnackBar).open(message, action?, config?)`. Import from `@xutyxd/shell-84/snackbar`.',
      },
    },
  },
});

export const Messages = meta.story({
  render: () => ({ moduleMetadata: { imports: [SnackBarDemo] }, template: '<s84-snack-bar-demo />' }),
});
