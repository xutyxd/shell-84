import { _CdkPrivateStyleLoader } from '@angular/cdk/private';
import { TestBed } from '@angular/core/testing';
import { S84BadgeStyles } from '@xutyxd/shell-84/badge';
import { _S84ButtonStyles } from '@xutyxd/shell-84/button';
import { _S84DialogStyles } from '@xutyxd/shell-84/dialog';
import { _S84SnackBarStyles } from '@xutyxd/shell-84/snackbar';

describe('Style loaders', () => {
  it('load the styles of every one, also when others were loaded before', () => {
    const loader = TestBed.inject(_CdkPrivateStyleLoader);
    [_S84ButtonStyles, S84BadgeStyles, _S84SnackBarStyles, _S84DialogStyles].forEach((styles) => loader.load(styles));
    const css = [...document.querySelectorAll('style')].map((style) => style.textContent).join('');

    for (const name of ['.s84-button', '.s84-badge', '.s84-snack-bar', '.s84-dialog-panel']) {
      expect(css).toContain(name);
    }
  });
});
