import { Component, computed, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { S84Autocomplete, S84AutocompleteTrigger } from '@xutyxd/shell-84/autocomplete';
import { S84Option } from '@xutyxd/shell-84/core';
import { S84_FORM_FIELD_DIRECTIVES } from '@xutyxd/shell-84/form-field';
import { S84Icon } from '@xutyxd/shell-84/icon';
import { S84Input } from '@xutyxd/shell-84/input';
import preview from '../.storybook/preview';

interface Node {
  id: string;
  name: string;
}

const NODES: Node[] = [
  { id: 'tyo', name: 'Tokyo' },
  { id: 'osa', name: 'Osaka' },
  { id: 'kyo', name: 'Kyoto' },
  { id: 'fra', name: 'Frankfurt' },
  { id: 'mad', name: 'Madrid' },
  { id: 'sfo', name: 'San Francisco' },
];

@Component({
  selector: 's84-autocomplete-demo',
  imports: [ReactiveFormsModule, S84Autocomplete, S84AutocompleteTrigger, S84Option, S84Input, S84Icon, ...S84_FORM_FIELD_DIRECTIVES],
  template: `
    <s84-form-field style="max-width: 360px">
      <s84-label>NODE-02 // Failover node</s84-label>
      <s84-icon s84Prefix>dns</s84-icon>
      <input s84Input [formControl]="node" [s84Autocomplete]="nodes" placeholder="Type a city" (input)="query.set($any($event.target).value)" />
      <s84-autocomplete #nodes autoActiveFirstOption [displayWith]="display">
        @for (n of filtered(); track n.id) {
          <s84-option [value]="n">{{ n.name }} · NODE-{{ n.id.toUpperCase() }}</s84-option>
        }
      </s84-autocomplete>
    </s84-form-field>
    <p class="s84-code-sm">value: {{ json(node.value) }}</p>
  `,
})
class AutocompleteDemo {
  readonly node = new FormControl<Node | string | null>(null);
  readonly query = signal('');
  readonly filtered = computed(() => {
    const q = this.query().toLowerCase();
    return NODES.filter((n) => n.name.toLowerCase().includes(q));
  });
  readonly display = (n: Node) => n.name;
  readonly json = (v: unknown) => JSON.stringify(v);
}

const meta = preview.meta({
  title: 'Components/Autocomplete',
  component: S84Autocomplete,
  subcomponents: { S84AutocompleteTrigger },
  parameters: {
    docs: {
      description: {
        component:
          'Suggestion panel for a text input. You filter the options; the trigger handles the panel, ' +
          'keyboard and forms. Import from `@xutyxd/shell-84/autocomplete`.',
      },
    },
  },
});

export const Filtered = meta.story({
  render: () => ({ moduleMetadata: { imports: [AutocompleteDemo] }, template: '<s84-autocomplete-demo />' }),
});
