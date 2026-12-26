import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { S84Option } from '@xutyxd/shell-84/core';
import { S84_AUTOCOMPLETE } from './autocomplete';

@Component({
  imports: [...S84_AUTOCOMPLETE, S84Option],
  template: `
    <input [s84Autocomplete]="fruits" />
    <s84-autocomplete #fruits><s84-option value="apple">Apple</s84-option></s84-autocomplete>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Host {}

describe('S84Autocomplete', () => {
  const render = async () => {
    const fixture = TestBed.createComponent(Host);
    document.body.append(fixture.nativeElement);
    await fixture.whenStable();
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;

    return {
      input,
      expanded: async () => {
        await fixture.whenStable();
        return input.getAttribute('aria-expanded') === 'true';
      },
    };
  };
  /** What the browser does: the focus comes after `mousedown`, unless someone prevents it. */
  const press = (input: HTMLInputElement) => {
    if (input.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }))) input.focus();
  };

  it('gets the focus with the mouse, and opens with the click', async () => {
    const { input, expanded } = await render();
    press(input);
    expect(document.activeElement).toBe(input);
    // Not yet: the panel could be under the pointer before it is in its place
    expect(await expanded()).toBe(false);
    input.click();
    expect(await expanded()).toBe(true);
  });

  it('opens with the focus of the keyboard', async () => {
    const { input, expanded } = await render();
    input.focus();
    expect(await expanded()).toBe(true);
  });

  it('stays closed after a selection, and opens with another click', async () => {
    const { input, expanded } = await render();
    press(input);
    input.click();
    expect(await expanded()).toBe(true);
    document.querySelector<HTMLElement>('s84-option')!.click();
    expect(await expanded()).toBe(false);
    expect(input.value).toBe('apple');
    press(input);
    input.click();
    expect(await expanded()).toBe(true);
  });
});
