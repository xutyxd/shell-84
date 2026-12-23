import { moduleMetadata } from '@storybook/angular-vite';
import { S84IconButton } from '@xutyxd/shell-84/button';
import { S84Icon } from '@xutyxd/shell-84/icon';
import {
  S84_TREE,
  S84Tree,
  S84TreeNode,
  S84TreeNodePadding,
  S84TreeNodeToggle,
} from '@xutyxd/shell-84/tree';
import preview from '../.storybook/preview';

interface Node {
  name: string;
  icon: string;
  children?: Node[];
}

const ORG: Node[] = [
  {
    name: 'bia-deck',
    icon: 'domain',
    children: [
      {
        name: 'Production',
        icon: 'folder',
        children: [
          { name: 'console.bia-deck.io', icon: 'public' },
          { name: 'api.bia-deck.io', icon: 'api' },
        ],
      },
      { name: 'Staging', icon: 'folder', children: [{ name: 'staging.bia-deck.io', icon: 'public' }] },
      { name: 'README', icon: 'description' },
    ],
  },
];

const meta = preview.meta({
  title: 'Components/Tree',
  component: S84Tree,
  subcomponents: { S84TreeNode, S84TreeNodePadding, S84TreeNodeToggle },
  decorators: [moduleMetadata({ imports: [...S84_TREE, S84IconButton, S84Icon] })],
  parameters: {
    docs: {
      description: {
        component:
          'Hierarchy on `@angular/cdk/tree` with the `mat-tree` API (`childrenAccessor` or `levelAccessor`). ' +
          'Arrow keys move and expand. Import `S84_TREE` from `@xutyxd/shell-84/tree`.',
      },
    },
  },
});

export const Flat = meta.story({
  render: () => ({
    props: {
      data: ORG,
      children: (n: Node) => n.children ?? [],
      hasChildren: (_: number, n: Node) => !!n.children?.length,
    },
    template: `
      <s84-tree [dataSource]="data" [childrenAccessor]="children" style="max-width: 360px">
        <s84-tree-node *s84TreeNodeDef="let node" s84TreeNodePadding>
          <s84-icon>{{ node.icon }}</s84-icon> {{ node.name }}
        </s84-tree-node>
        <s84-tree-node *s84TreeNodeDef="let node; when: hasChildren" s84TreeNodePadding [isExpandable]="true">
          <button s84-icon-button="text" size="sm" s84TreeNodeToggle [attr.aria-label]="'Toggle ' + node.name">
            <s84-icon class="s84-tree-chevron">chevron_right</s84-icon>
          </button>
          <s84-icon>{{ node.icon }}</s84-icon> {{ node.name }}
        </s84-tree-node>
      </s84-tree>`,
  }),
});
