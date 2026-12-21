import {
  CDK_TREE_NODE_OUTLET_NODE,
  CdkNestedTreeNode,
  CdkTree,
  CdkTreeNode,
  CdkTreeNodeDef,
  CdkTreeNodeOutlet,
  CdkTreeNodePadding,
  CdkTreeNodeToggle,
} from '@angular/cdk/tree';
import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  inject,
  Input,
  numberAttribute,
  ViewChild,
  ViewContainerRef,
  ViewEncapsulation,
} from '@angular/core';

/** Where the children of a nested node render: `<div s84TreeNodeOutlet></div>`. */
@Directive({
  selector: '[s84TreeNodeOutlet]',
  providers: [{ provide: CdkTreeNodeOutlet, useExisting: S84TreeNodeOutlet }],
})
export class S84TreeNodeOutlet implements CdkTreeNodeOutlet {
  readonly viewContainer = inject(ViewContainerRef);
  readonly _node = inject(CDK_TREE_NODE_OUTLET_NODE, { optional: true });
}

/**
 * Hierarchical list, built on `@angular/cdk/tree` with the same API as `mat-tree`.
 *
 *   <s84-tree [dataSource]="nodes" [childrenAccessor]="children">
 *     <s84-tree-node *s84TreeNodeDef="let node" s84TreeNodePadding>{{ node.name }}</s84-tree-node>
 *     <s84-tree-node *s84TreeNodeDef="let node; when: hasChildren" s84TreeNodePadding isExpandable>
 *       <button s84-icon-button="text" size="sm" s84TreeNodeToggle [attr.aria-label]="'Toggle ' + node.name">
 *         <s84-icon class="s84-tree-chevron">chevron_right</s84-icon>
 *       </button>
 *       {{ node.name }}
 *     </s84-tree-node>
 *   </s84-tree>
 */
@Component({
  selector: 's84-tree',
  exportAs: 's84Tree',
  imports: [S84TreeNodeOutlet],
  template: '<ng-container s84TreeNodeOutlet />',
  styleUrl: 'tree.scss',
  encapsulation: ViewEncapsulation.None,
  // The CDK tree drives its own rendering.
  changeDetection: ChangeDetectionStrategy.Eager,
  providers: [{ provide: CdkTree, useExisting: S84Tree }],
  host: { class: 's84-tree' },
})
export class S84Tree<T, K = T> extends CdkTree<T, K> {
  @ViewChild(S84TreeNodeOutlet, { static: true }) override _nodeOutlet: S84TreeNodeOutlet = undefined!;
}

/** Template for a kind of node: `*s84TreeNodeDef="let node; when: isFolder"`. */
@Directive({
  selector: '[s84TreeNodeDef]',
  providers: [{ provide: CdkTreeNodeDef, useExisting: S84TreeNodeDef }],
  inputs: [{ name: 'when', alias: 's84TreeNodeDefWhen' }],
})
export class S84TreeNodeDef<T> extends CdkTreeNodeDef<T> {
  @Input('s84TreeNode') data: T = undefined!;
}

/** A row of the tree. */
@Directive({
  selector: 's84-tree-node',
  exportAs: 's84TreeNode',
  providers: [{ provide: CdkTreeNode, useExisting: S84TreeNode }],
  outputs: ['activation', 'expandedChange'],
  host: {
    class: 's84-tree-node',
    '[class.s84-tree-node--expanded]': 'isExpanded',
    '[class.s84-tree-node--disabled]': 'isDisabled',
  },
})
export class S84TreeNode<T, K = T> extends CdkTreeNode<T, K> {
  @Input({ transform: (v: unknown) => v === '' || !!v })
  get disabled(): boolean {
    return this.isDisabled;
  }
  set disabled(value: boolean) {
    this.isDisabled = value;
  }
}

/** A node that renders its children inside `s84TreeNodeOutlet`. */
@Directive({
  selector: 's84-nested-tree-node',
  exportAs: 's84NestedTreeNode',
  providers: [
    { provide: CdkNestedTreeNode, useExisting: S84NestedTreeNode },
    { provide: CdkTreeNode, useExisting: S84NestedTreeNode },
    { provide: CDK_TREE_NODE_OUTLET_NODE, useExisting: S84NestedTreeNode },
  ],
  outputs: ['activation', 'expandedChange'],
  host: {
    class: 's84-tree-node s84-nested-tree-node',
    '[class.s84-tree-node--expanded]': 'isExpanded',
  },
})
export class S84NestedTreeNode<T, K = T> extends CdkNestedTreeNode<T, K> {
  @Input('s84NestedTreeNode') node: T = undefined!;
}

/** Indents a flat node by its level. */
@Directive({
  selector: '[s84TreeNodePadding]',
  providers: [{ provide: CdkTreeNodePadding, useExisting: S84TreeNodePadding }],
})
export class S84TreeNodePadding<T, K = T> extends CdkTreeNodePadding<T, K> {
  @Input({ alias: 's84TreeNodePadding', transform: numberAttribute })
  override get level(): number {
    return this._level;
  }
  override set level(value: number) {
    this._setLevelInput(value);
  }

  @Input('s84TreeNodePaddingIndent')
  override get indent(): number | string {
    return this._indent;
  }
  override set indent(indent: number | string) {
    this._setIndentInput(indent);
  }
}

/** Expands or collapses its node on click. */
@Directive({
  selector: '[s84TreeNodeToggle]',
  providers: [{ provide: CdkTreeNodeToggle, useExisting: S84TreeNodeToggle }],
  inputs: [{ name: 'recursive', alias: 's84TreeNodeToggleRecursive' }],
  host: { class: 's84-tree-node-toggle' },
})
export class S84TreeNodeToggle<T, K = T> extends CdkTreeNodeToggle<T, K> {}

export const S84_TREE = [
  S84Tree,
  S84TreeNode,
  S84NestedTreeNode,
  S84TreeNodeDef,
  S84TreeNodePadding,
  S84TreeNodeToggle,
  S84TreeNodeOutlet,
] as const;
