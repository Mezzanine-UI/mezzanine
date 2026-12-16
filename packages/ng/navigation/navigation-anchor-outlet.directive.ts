import {
  Directive,
  inject,
  input,
  inputBinding,
  OnChanges,
  output,
  outputBinding,
  SimpleChanges,
  TemplateRef,
  Type,
  ViewContainerRef,
} from '@angular/core';
import { MznTooltip } from '@mezzanine-ui/ng/tooltip';

/** Puts on a custom anchor what the option puts on its native one. */
@Directive({
  selector: '[mznNavigationAnchor]',
  host: {
    '[attr.aria-label]': 'label()',
    '[class]': 'contentClass()',
    tabindex: '0',
    '(click)': 'activate.emit()',
  },
})
class MznNavigationAnchor {
  readonly contentClass = input.required<string>();

  readonly label = input.required<string | null>();

  readonly activate = output<void>();
}

/**
 * Renders a navigation option's link with a component of the consumer, which
 * receives `href` and projects the option's content.
 *
 * @internal
 */
@Directive({
  selector: '[mznNavigationAnchorOutlet]',
})
export class MznNavigationAnchorOutlet implements OnChanges {
  private readonly viewContainerRef = inject(ViewContainerRef);

  /** The component to render. */
  readonly component = input.required<Type<unknown>>({
    alias: 'mznNavigationAnchorOutlet',
  });

  /** The content to project into it. */
  readonly content = input.required<TemplateRef<unknown>>();

  readonly contentClass = input.required<string>();

  readonly href = input.required<string | undefined>();

  readonly label = input.required<string | null>();

  readonly tooltip = input.required<string | undefined>();

  readonly tooltipOffset = input.required<number>();

  readonly tooltipPlacement = input.required<'right' | 'top'>();

  readonly activate = output<void>();

  ngOnChanges({ component, content }: SimpleChanges): void {
    if (component || content) this.render();
  }

  private render(): void {
    this.viewContainerRef.clear();

    // The view stays in this container, which keeps it checked and destroyed
    // with the rest; only its nodes move into the component.
    const { rootNodes } = this.viewContainerRef.createEmbeddedView(
      this.content(),
    );

    this.viewContainerRef.createComponent(this.component(), {
      bindings: [inputBinding('href', this.href)],
      directives: [
        {
          bindings: [
            inputBinding('contentClass', this.contentClass),
            inputBinding('label', this.label),
            outputBinding('activate', () => this.activate.emit()),
          ],
          type: MznNavigationAnchor,
        },
        {
          bindings: [
            inputBinding('mznTooltip', this.tooltip),
            inputBinding('tooltipOffset', this.tooltipOffset),
            inputBinding('tooltipPlacement', this.tooltipPlacement),
          ],
          type: MznTooltip,
        },
      ],
      projectableNodes: [rootNodes],
    });
  }
}
