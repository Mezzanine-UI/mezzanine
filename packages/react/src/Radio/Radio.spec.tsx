import { useState } from 'react';
import { LightIcon } from '@mezzanine-ui/icons';
import { cleanup, fireEvent, render } from '../../__test-utils__';
import {
  describeForwardRefToHTMLElement,
  describeHostElementClassNameAppendable,
} from '../../__test-utils__/common';
import Radio, { RadioGroup } from '.';

describe('<Radio />', () => {
  afterEach(cleanup);

  describeForwardRefToHTMLElement(HTMLDivElement, (ref) =>
    render(<Radio ref={ref} />),
  );

  describeHostElementClassNameAppendable('foo', (className) =>
    render(<Radio className={className} />),
  );

  it('should bind host class', () => {
    const { getHostHTMLElement } = render(<Radio />);
    const element = getHostHTMLElement();
    const { firstElementChild: controllerElement } = element.firstElementChild!;
    const { firstElementChild } = controllerElement!;

    expect(firstElementChild!.classList.contains('mzn-radio')).toBeTruthy();
  });

  it('input of radio should be set to type="radio"', () => {
    const { getHostHTMLElement } = render(<Radio />);
    const element = getHostHTMLElement();
    const [inputElement] = element.getElementsByTagName('input');

    expect(inputElement.getAttribute('type')).toBe('radio');
  });

  it('prop: withInputConfig', () => {
    const { getHostHTMLElement } = render(
      <Radio withInputConfig={{ width: 120 }} />,
    );
    const element = getHostHTMLElement();
    const [inputWrapperElement] = element.getElementsByTagName('div');
    const [inputContainer] = inputWrapperElement.getElementsByTagName('div');

    expect(
      inputContainer!.classList.contains('mzn-input-container'),
    ).toBeTruthy();
  });

  describe('prop: checked', () => {
    [false, true].forEach((checked) => {
      it('should', () => {
        const { getHostHTMLElement } = render(<Radio checked={checked} />);
        const element = getHostHTMLElement();
        const [radio] = element.getElementsByClassName('mzn-radio');
        const [input] = element.getElementsByTagName('input');

        expect(radio!.classList.contains('mzn-radio--checked')).toBe(checked);
        expect(input.getAttribute('aria-checked')).toBe(`${checked}`);
        expect(input.checked).toBe(checked);
      });
    });
  });

  describe('prop: disabled', () => {
    function testDisabled(input: HTMLInputElement, disabled: boolean) {
      expect(input.disabled).toBe(disabled);
      expect(input.hasAttribute('disabled')).toBe(disabled);
      expect(input.getAttribute('aria-disabled')).toBe(`${disabled}`);
    }

    it('should render disabled=false by default', () => {
      const { getHostHTMLElement } = render(<Radio />);
      const element = getHostHTMLElement();
      const [input] = element.getElementsByTagName('input');

      testDisabled(input, false);
    });

    [false, true].forEach((disabled) => {
      const message = disabled
        ? 'should have disabled attribute and set aria-disabled to true'
        : 'should not have disabled and set aria-disabled to false';

      it(message, () => {
        const { getHostHTMLElement } = render(<Radio disabled={disabled} />);
        const element = getHostHTMLElement();
        const [input] = element.getElementsByTagName('input');

        testDisabled(input, disabled);
      });
    });

    it('should use disabled from radio group if disabled not passed', () => {
      const { getHostHTMLElement } = render(
        <RadioGroup disabled>
          <Radio />
          <Radio disabled={false} />
        </RadioGroup>,
      );
      const element = getHostHTMLElement();
      const [input1, input2] = element.getElementsByTagName('input');

      testDisabled(input1, true);
      testDisabled(input2, false);
    });
  });

  describe('prop: inputProps', () => {
    it('should pass inputProps.id to InputCheck.htmlFor', () => {
      const testId = 'foo';

      const { getHostHTMLElement } = render(
        <Radio inputProps={{ id: testId }} />,
      );
      const element = getHostHTMLElement();
      const [labelElement] = element.getElementsByTagName('label');
      const [inputElement] = element.getElementsByTagName('input');

      expect(labelElement.getAttribute('for')).toBe(testId);
      expect(inputElement.getAttribute('id')).toBe(testId);
    });

    it('should inputProps.name be bound to input', () => {
      const { getHostHTMLElement } = render(
        <Radio inputProps={{ name: 'foo' }} />,
      );
      const element = getHostHTMLElement();
      const [input] = element.getElementsByTagName('input');

      expect(input.name).toBe('foo');
    });

    it('should use name from Radio group if inputProps.name not passed', () => {
      const { getHostHTMLElement } = render(
        <RadioGroup name="foo">
          <Radio />
          <Radio inputProps={{ name: 'bar' }} />
        </RadioGroup>,
      );
      const element = getHostHTMLElement();
      const [input1, input2] = element.getElementsByTagName('input');

      expect(input1.name).toBe('foo');
      expect(input2.name).toBe('bar');
    });
  });

  describe('prop: icon', () => {
    const { getHostHTMLElement } = render(
      <Radio type="segment" icon={LightIcon} />,
    );
    const element = getHostHTMLElement();
    const [radio] = element.getElementsByClassName('mzn-radio');
    const icons = radio.getElementsByClassName('mzn-icon');

    expect(icons.length).toBe(1);
  });

  describe('prop: type', () => {
    it('should be have segmented class', () => {
      const { getHostHTMLElement } = render(<Radio type="segment" />);
      const element = getHostHTMLElement();
      const [radio] = element.getElementsByClassName('mzn-radio');

      expect(radio!.classList.contains('mzn-radio--segmented')).toBe(true);
    });

    it('should be have segmented class if RadioGroup type="segment', () => {
      const { getHostHTMLElement } = render(
        <RadioGroup type="segment">
          <Radio />
        </RadioGroup>,
      );
      const element = getHostHTMLElement();
      const [radio] = element.getElementsByClassName('mzn-radio');

      expect(radio!.classList.contains('mzn-radio--segmented')).toBe(true);
    });
  });

  describe('prop: value', () => {
    it('should be bound to input', () => {
      const { getHostHTMLElement } = render(<Radio value="foo" />);
      const element = getHostHTMLElement();
      const [inputElement] = element.getElementsByTagName('input');

      expect(inputElement.value).toBe('foo');
    });
  });

  describe('control', () => {
    it('uncontrolled', () => {
      const onChange = jest.fn();
      const { getHostHTMLElement } = render(
        <Radio onChange={(event) => onChange(event.target.checked)} />,
      );
      const element = getHostHTMLElement();
      const [inputElement] = element.getElementsByTagName('input');

      expect(inputElement.checked).toBeFalsy();

      fireEvent.click(inputElement);
      expect(onChange).toHaveBeenCalledTimes(1);
      expect(onChange).toHaveBeenCalledWith(true);
      expect(inputElement.checked).toBeTruthy();
    });

    it('controlled', () => {
      const TestingComponent = () => {
        const [checked, setChecked] = useState(false);

        return (
          <Radio
            checked={checked}
            defaultChecked
            onChange={(event) => setChecked(event.target.checked)}
          />
        );
      };

      const { getHostHTMLElement } = render(<TestingComponent />);
      const element = getHostHTMLElement();
      const [inputElement] = element.getElementsByTagName('input');

      expect(inputElement.checked).toBeFalsy();

      fireEvent.click(inputElement);
      expect(inputElement.checked).toBeTruthy();
    });
  });

  describe('prop: name', () => {
    const nameOf = (element: HTMLElement) =>
      element.querySelector('input')!.getAttribute('name');

    it('should name the native input', () => {
      expect(nameOf(render(<Radio name="own" />).getHostHTMLElement())).toBe(
        'own',
      );
    });

    it('should win over inputProps.name, which wins over the group', () => {
      const { getHostHTMLElement, rerender } = render(
        <RadioGroup name="group">
          <Radio inputProps={{ name: 'inner' }} name="own" />
        </RadioGroup>,
      );

      expect(nameOf(getHostHTMLElement())).toBe('own');

      rerender(
        <RadioGroup name="group">
          <Radio inputProps={{ name: 'inner' }} />
        </RadioGroup>,
      );
      expect(nameOf(getHostHTMLElement())).toBe('inner');

      rerender(
        <RadioGroup name="group">
          <Radio />
        </RadioGroup>,
      );
      expect(nameOf(getHostHTMLElement())).toBe('group');
    });
  });
});
