import { ChangeDetectionStrategy, Component, input, ViewEncapsulation } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { S84Alert } from '@xutyxd/shell-84/alert';
import { S84Badge, S84BadgeDirective, S84Led } from '@xutyxd/shell-84/badge';
import { S84Button, S84IconButton } from '@xutyxd/shell-84/button';
import { S84_BUTTON_TOGGLE } from '@xutyxd/shell-84/button-toggle';
import { S84_CARD } from '@xutyxd/shell-84/card';
import { S84Checkbox } from '@xutyxd/shell-84/checkbox';
import { S84_CHIPS } from '@xutyxd/shell-84/chips';
import { S84CopyButton } from '@xutyxd/shell-84/clipboard';
import { S84Option } from '@xutyxd/shell-84/core';
import { S84Calendar } from '@xutyxd/shell-84/datepicker';
import { S84Divider } from '@xutyxd/shell-84/divider';
import { S84_EXPANSION } from '@xutyxd/shell-84/expansion';
import { S84_FORM_FIELD_DIRECTIVES } from '@xutyxd/shell-84/form-field';
import { S84Icon } from '@xutyxd/shell-84/icon';
import { S84Input, S84PasswordToggle } from '@xutyxd/shell-84/input';
import { S84_LIST } from '@xutyxd/shell-84/list';
import { S84_MENU } from '@xutyxd/shell-84/menu';
import { S84Meter } from '@xutyxd/shell-84/meter';
import { S84OtpInput } from '@xutyxd/shell-84/otp-input';
import { S84Paginator } from '@xutyxd/shell-84/paginator';
import { S84ProgressBar } from '@xutyxd/shell-84/progress-bar';
import { S84ProgressSpinner } from '@xutyxd/shell-84/progress-spinner';
import { S84_RADIO } from '@xutyxd/shell-84/radio';
import { S84Select } from '@xutyxd/shell-84/select';
import { S84_SIDENAV } from '@xutyxd/shell-84/sidenav';
import { S84SlideToggle } from '@xutyxd/shell-84/slide-toggle';
import { S84Slider } from '@xutyxd/shell-84/slider';
import { S84_STEPPER } from '@xutyxd/shell-84/stepper';
import { S84_TABLE } from '@xutyxd/shell-84/table';
import { S84_TABS } from '@xutyxd/shell-84/tabs';
import { S84_TOOLBAR } from '@xutyxd/shell-84/toolbar';
import { S84_TREE } from '@xutyxd/shell-84/tree';
import preview from '../.storybook/preview';

/** One component of the gallery: a live, inert preview that links to its docs page. */
@Component({
  selector: 'gallery-item',
  imports: [...S84_CARD],
  template: `
    <s84-card interactive class="gallery-item">
      <div class="gallery-item__preview" inert><ng-content /></div>
      <s84-card-content>
        <h3 s84CardTitle><a [href]="'./?path=/' + (path() || 'docs/components-' + page() + '--docs')" target="_top">{{ name() }}</a></h3>
        <p s84CardSubtitle>{{ text() }}</p>
      </s84-card-content>
    </s84-card>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class GalleryItem {
  readonly name = input.required<string>();
  readonly text = input.required<string>();
  /** Docs page, as in `components-{page}--docs`. */
  readonly page = input('');
  /** Full Storybook path, to link to a single story instead. */
  readonly path = input('');
}

/** Tooltips only exist while hovering, so the gallery renders the panel itself. */
@Component({
  selector: 'gallery-tooltip',
  template: `<div class="s84-tooltip">Copy to clipboard</div>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  // Pulls in the tooltip styles.
  styleUrl: '../tooltip/tooltip.scss',
  encapsulation: ViewEncapsulation.None,
})
class GalleryTooltip {}

interface TreeItem {
  name: string;
  icon: string;
  level: number;
}

@Component({
  selector: 'component-gallery',
  imports: [
    ReactiveFormsModule, GalleryItem, GalleryTooltip, S84Alert, S84Badge, S84BadgeDirective, S84Led, S84Button, S84IconButton,
    ...S84_BUTTON_TOGGLE, ...S84_CARD, S84Checkbox, ...S84_CHIPS, S84CopyButton, S84Option, S84Calendar, S84Divider,
    ...S84_EXPANSION, ...S84_FORM_FIELD_DIRECTIVES, S84Icon, S84Input, S84PasswordToggle, ...S84_LIST, ...S84_MENU,
    S84Meter, S84OtpInput, S84Paginator, S84ProgressBar, S84ProgressSpinner, ...S84_RADIO, S84Select, ...S84_SIDENAV,
    S84SlideToggle, S84Slider, ...S84_STEPPER, ...S84_TABLE, ...S84_TABS, ...S84_TOOLBAR, ...S84_TREE,
  ],
  templateUrl: './gallery.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class ComponentGallery {
  readonly date = new Date(1984, 0, 24);
  readonly code = new FormControl('1984');
  readonly rows = [
    { id: 'ses_9f42', device: 'Tokyo deck' },
    { id: 'ses_8c19', device: 'Osaka deck' },
  ];
  readonly tree: TreeItem[] = [
    { name: 'bia-deck', icon: 'domain', level: 0 },
    { name: 'Production', icon: 'folder', level: 1 },
    { name: 'Staging', icon: 'folder', level: 1 },
  ];
  readonly level = (item: TreeItem) => item.level;
}

const meta = preview.meta({
  title: 'Gallery',
  tags: ['!autodocs'],
  parameters: { layout: 'fullscreen', controls: { disable: true } },
});

export const Components = meta.story({
  render: () => ({ moduleMetadata: { imports: [ComponentGallery] }, template: '<component-gallery />' }),
});
