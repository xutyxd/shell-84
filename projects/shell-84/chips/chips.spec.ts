import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { S84_CHIPS, S84ChipInputEvent } from './chips';

@Component({
  imports: [...S84_CHIPS],
  template: `
    <s84-chip-grid #grid>
      @for (t of tags; track t) { <s84-chip removable (removed)="remove(t)">{{ t }}</s84-chip> }
      <input [s84ChipInputFor]="grid" (chipTokenEnd)="add($event)" />
    </s84-chip-grid>`,
})
class Host {
  tags = ['a'];
  add(event: S84ChipInputEvent) {
    this.tags = [...this.tags, event.value];
    event.clear();
  }
  remove(tag: string) {
    this.tags = this.tags.filter((t) => t !== tag);
  }
}

describe('S84Chips', () => {
  it('adds a chip on Enter and clears the input', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const input: HTMLInputElement = fixture.nativeElement.querySelector('input');
    input.value = '  b ';
    input.dispatchEvent(new KeyboardEvent('keydown', { keyCode: 13 } as KeyboardEventInit));
    await fixture.whenStable();
    expect(fixture.componentInstance.tags).toEqual(['a', 'b']);
    expect(input.value).toBe('');
  });

  it('removes a chip from its remove button', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    fixture.nativeElement.querySelector('.s84-chip__remove').click();
    await fixture.whenStable();
    expect(fixture.componentInstance.tags).toEqual([]);
  });
});
