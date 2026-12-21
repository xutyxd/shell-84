import { TestBed } from '@angular/core/testing';
import { S84PageEvent, S84Paginator } from './paginator';

describe('S84Paginator', () => {
  function setup() {
    const fixture = TestBed.createComponent(S84Paginator);
    fixture.componentRef.setInput('length', 95);
    fixture.componentRef.setInput('pageSize', 10);
    const events: S84PageEvent[] = [];
    fixture.componentInstance.page.subscribe((e) => events.push(e));
    return { paginator: fixture.componentInstance, events, fixture };
  }

  it('moves between pages and stops at the ends', () => {
    const { paginator, events } = setup();
    paginator.previousPage();
    expect(events.length).toBe(0);
    paginator.nextPage();
    paginator.lastPage();
    expect(paginator.pageIndex()).toBe(9);
    paginator.nextPage();
    expect(events.map((e) => e.pageIndex)).toEqual([1, 9]);
  });

  it('keeps the first visible item when the page size changes', () => {
    const { paginator } = setup();
    paginator.pageIndex.set(4); // items 40–49
    paginator.changePageSize(25);
    expect(paginator.pageIndex()).toBe(1); // items 25–49
  });

  it('renders the range label', async () => {
    const { fixture } = setup();
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('1–10 / 95');
  });
});
