import { Component, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { S84Sort, S84SortHeader, S84SortState } from './sort';

@Component({
  imports: [S84Sort, S84SortHeader],
  template: `
    <table s84Sort (sortChange)="last = $event">
      <tr><th s84-sort-header="name">Name</th><th s84-sort-header="date" start="desc">Date</th></tr>
    </table>`,
})
class Host {
  readonly sort = viewChild.required(S84Sort);
  last: S84SortState | null = null;
}

describe('S84Sort', () => {
  it('cycles asc → desc → none and reflects aria-sort', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const [name] = fixture.nativeElement.querySelectorAll('th');
    const button = name.querySelector('button') as HTMLButtonElement;

    button.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.last).toEqual({ active: 'name', direction: 'asc' });
    expect(name.getAttribute('aria-sort')).toBe('ascending');

    button.click();
    await fixture.whenStable();
    expect(name.getAttribute('aria-sort')).toBe('descending');

    button.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.last?.direction).toBe('');
    expect(name.getAttribute('aria-sort')).toBe('none');
  });

  it('honours a header start direction', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    fixture.nativeElement.querySelectorAll('th')[1].querySelector('button').click();
    await fixture.whenStable();
    expect(fixture.componentInstance.last).toEqual({ active: 'date', direction: 'desc' });
  });
});
