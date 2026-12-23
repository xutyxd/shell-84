import { afterNextRender, Component, viewChild } from '@angular/core';
import { S84Badge } from '@xutyxd/shell-84/badge';
import { S84Button } from '@xutyxd/shell-84/button';
import { S84_CARD } from '@xutyxd/shell-84/card';
import { S84_FORM_FIELD_DIRECTIVES } from '@xutyxd/shell-84/form-field';
import { S84Icon } from '@xutyxd/shell-84/icon';
import { S84Input } from '@xutyxd/shell-84/input';
import { S84Paginator } from '@xutyxd/shell-84/paginator';
import { S84_SORT, S84Sort, S84SortHeader } from '@xutyxd/shell-84/sort';
import { S84_TABLE, S84TableDataSource, S84Table } from '@xutyxd/shell-84/table';
import preview from '../.storybook/preview';

interface Session {
  id: string;
  device: string;
  issued: string;
  status: 'current' | 'passkey' | 'idle' | 'expiring';
}

const DEVICES = ['macOS 15.2 · Firefox 133', 'iOS 18.1 · Safari', 'Linux 6.11 · Bia CLI', 'Windows 11 · Edge', 'Android 15 · Chrome'];
const CITIES = ['Tokyo', 'Osaka', 'Kyoto', 'Sapporo', 'Fukuoka'];
const STATUSES: Session['status'][] = ['passkey', 'idle', 'expiring'];
const SESSIONS: Session[] = Array.from({ length: 23 }, (_, i) => ({
  id: `ses_${(0x8c19e04a + i * 7919).toString(16).slice(-8)}`,
  device: `${DEVICES[i % 5]} (${CITIES[(i * 3) % 5]}, JP)`,
  issued: `2026-12-${String(20 - (i % 19)).padStart(2, '0')} ${String((9 + i) % 24).padStart(2, '0')}:${String((i * 13) % 60).padStart(2, '0')}`,
  status: i === 0 ? 'current' : STATUSES[i % 3],
}));

const BADGE = { current: 'primary', passkey: 'secondary', idle: 'neutral', expiring: 'tertiary' } as const;

@Component({
  selector: 's84-table-demo',
  imports: [...S84_TABLE, ...S84_SORT, ...S84_CARD, ...S84_FORM_FIELD_DIRECTIVES, S84Paginator, S84Badge, S84Button, S84Input, S84Icon],
  template: `
    <s84-card>
      <s84-card-header>
        <span>SES-03 // Active Kratos sessions</span>
        <button s84-button="tonal" color="error" size="sm">Revoke other sessions</button>
      </s84-card-header>
      <div style="padding: 12px 24px">
        <s84-form-field style="max-width: 320px">
          <s84-icon s84Prefix>search</s84-icon>
          <input s84Input aria-label="Filter sessions" placeholder="Filter…" (input)="sessions.filter = $any($event.target).value" />
        </s84-form-field>
      </div>
      <div class="s84-table-container">
        <table s84-table [dataSource]="sessions" s84Sort s84SortActive="issued" s84SortDirection="desc" interactive>
          <ng-container s84ColumnDef="id">
            <th s84-header-cell *s84HeaderCellDef s84-sort-header>Session ID</th>
            <td s84-cell *s84CellDef="let s" class="s84-cell--mono">{{ s.id }}</td>
          </ng-container>
          <ng-container s84ColumnDef="device">
            <th s84-header-cell *s84HeaderCellDef>Device / location</th>
            <td s84-cell *s84CellDef="let s">{{ s.device }}</td>
          </ng-container>
          <ng-container s84ColumnDef="issued">
            <th s84-header-cell *s84HeaderCellDef s84-sort-header>Issued at</th>
            <td s84-cell *s84CellDef="let s" class="s84-cell--mono s84-cell--muted">{{ s.issued }}</td>
          </ng-container>
          <ng-container s84ColumnDef="status">
            <th s84-header-cell *s84HeaderCellDef s84-sort-header>Status</th>
            <td s84-cell *s84CellDef="let s"><s84-badge [color]="badge[s.status]">{{ s.status }}</s84-badge></td>
          </ng-container>
          <ng-container s84ColumnDef="action">
            <th s84-header-cell *s84HeaderCellDef class="s84-cell--end">Action</th>
            <td s84-cell *s84CellDef="let s" class="s84-cell--end">
              @if (s.status === 'current') { <span class="s84-label-mono">ACTIVE DECK</span> }
              @else { <button s84-button="tonal" color="error" size="sm" mono>Revoke</button> }
            </td>
          </ng-container>
          <tr s84-header-row *s84HeaderRowDef="columns"></tr>
          <tr s84-row *s84RowDef="let row; columns: columns"></tr>
          <tr *s84NoDataRow><td [attr.colspan]="columns.length">No sessions match the filter.</td></tr>
        </table>
      </div>
      <s84-paginator [pageSize]="5" [pageSizeOptions]="[5, 10, 25]" />
    </s84-card>
  `,
})
class TableDemo {
  readonly columns = ['id', 'device', 'issued', 'status', 'action'];
  readonly badge = BADGE;
  readonly sessions = new S84TableDataSource(SESSIONS);
  private readonly sort = viewChild.required(S84Sort);
  private readonly paginator = viewChild.required(S84Paginator);

  constructor() {
    afterNextRender(() => {
      this.sessions.sort = this.sort();
      this.sessions.paginator = this.paginator();
    });
  }
}

const meta = preview.meta({
  title: 'Components/Table',
  component: S84Table,
  subcomponents: { S84Sort, S84SortHeader, S84Paginator },
  parameters: {
    docs: {
      description: {
        component:
          'Data table on a native `<table>`, built on `@angular/cdk/table` with the `mat-table` API. ' +
          '`S84TableDataSource` filters, sorts (`@xutyxd/shell-84/sort`) and pages (`@xutyxd/shell-84/paginator`) on the client. ' +
          'Cell helpers: `.s84-cell--mono`, `.s84-cell--muted`, `.s84-cell--end`. Import `S84_TABLE` from `@xutyxd/shell-84/table`.',
      },
    },
  },
});

export const SortFilterPage = meta.story({
  name: 'Sort, filter & page',
  render: () => ({ moduleMetadata: { imports: [TableDemo] }, template: '<s84-table-demo />' }),
});
