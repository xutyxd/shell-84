import { TestBed } from '@angular/core/testing';
import { S84Theme } from './theme';

describe('S84Theme', () => {
  afterEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove('s84-dark', 's84-light');
  });

  it('forces a scheme with a class on <html> and remembers it', () => {
    const theme = TestBed.inject(S84Theme);
    theme.setMode('dark');
    TestBed.tick();
    expect(document.documentElement.classList.contains('s84-dark')).toBe(true);
    expect(theme.scheme()).toBe('dark');
    expect(localStorage.getItem('s84-theme')).toBe('dark');
  });

  it('follows the system when mode is system', () => {
    const theme = TestBed.inject(S84Theme);
    theme.setMode('system');
    TestBed.tick();
    const classes = document.documentElement.classList;
    expect(classes.contains('s84-dark') || classes.contains('s84-light')).toBe(false);
    expect(theme.scheme()).toBe('light'); // matchMedia mock reports light
  });

  it('toggles between light and dark', () => {
    const theme = TestBed.inject(S84Theme);
    theme.setMode('light');
    theme.toggle();
    expect(theme.mode()).toBe('dark');
  });
});
