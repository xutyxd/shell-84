import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { S84_TABS } from './tabs';

@Component({
  imports: [...S84_TABS],
  template: `
    <s84-tab-group [(selectedIndex)]="index">
      <s84-tab label="One">First</s84-tab>
      <s84-tab label="Two" disabled>Second</s84-tab>
      <s84-tab label="Three">Third</s84-tab>
    </s84-tab-group>`,
})
class Host {
  index = 0;
}

describe('S84TabGroup', () => {
  it('selects tabs on click and skips disabled ones', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const tabs = fixture.nativeElement.querySelectorAll('[role=tab]');
    expect(tabs[0].getAttribute('aria-selected')).toBe('true');
    expect(fixture.nativeElement.querySelector('[role=tabpanel]').textContent).toContain('First');

    tabs[1].click();
    await fixture.whenStable();
    expect(fixture.componentInstance.index).toBe(0);

    tabs[2].click();
    await fixture.whenStable();
    expect(fixture.componentInstance.index).toBe(2);
    expect(fixture.nativeElement.querySelector('[role=tabpanel]').textContent).toContain('Third');
  });
});
