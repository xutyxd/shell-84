import { Component, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { S84Paginator } from '@xutyxd/shell-84/paginator';
import { S84Sort } from '@xutyxd/shell-84/sort';
import { firstValueFrom } from 'rxjs';
import { S84TableDataSource } from './table';

interface Row {
  id: string;
  n: number;
}

const ROWS: Row[] = [
  { id: 'b', n: 2 },
  { id: 'a', n: 10 },
  { id: 'c', n: 1 },
];

@Component({
  imports: [S84Sort, S84Paginator],
  template: `<div s84Sort s84SortActive="n" s84SortDirection="desc"></div><s84-paginator [pageSize]="2" />`,
})
class Host {
  readonly sort = viewChild.required(S84Sort);
  readonly paginator = viewChild.required(S84Paginator);
}

describe('S84TableDataSource', () => {
  it('filters on any value', async () => {
    const source = new S84TableDataSource(ROWS);
    source.filter = 'C';
    expect(await firstValueFrom(source.connect())).toEqual([{ id: 'c', n: 1 }]);
  });

  it('sorts numbers numerically', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const source = new S84TableDataSource(ROWS);
    source.sort = fixture.componentInstance.sort();
    const rows = await firstValueFrom(source.connect());
    expect(rows.map((r) => r.n)).toEqual([10, 2, 1]);
  });

  it('pages and reports the length to the paginator', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const paginator = fixture.componentInstance.paginator();
    paginator.pageIndex.set(1);
    const source = new S84TableDataSource(ROWS);
    source.paginator = paginator;
    expect(await firstValueFrom(source.connect())).toEqual([{ id: 'c', n: 1 }]);
    expect(paginator.length()).toBe(3);
  });
});
