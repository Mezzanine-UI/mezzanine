import { getCSSVariableValue } from './get-css-variable-value';

const VARIABLE = '--mzn-test-scoped-token';

describe('getCSSVariableValue()', () => {
  afterEach(() => {
    document.documentElement.style.removeProperty(VARIABLE);
    document.body.innerHTML = '';
  });

  it('should read from the document root when no element is given', () => {
    document.documentElement.style.setProperty(VARIABLE, '0.5rem');

    expect(getCSSVariableValue(VARIABLE)).toBe('0.5rem');
  });

  it('should read from the given element, so tokens scoped below the root (e.g. on a shadow `:host`) resolve', () => {
    const element = document.createElement('div');

    element.style.setProperty(VARIABLE, '0.75rem');
    document.body.appendChild(element);

    expect(getCSSVariableValue(VARIABLE)).toBe('');
    expect(getCSSVariableValue(VARIABLE, element)).toBe('0.75rem');
  });

  it('should fall back to the document root when the element is null', () => {
    document.documentElement.style.setProperty(VARIABLE, '0.5rem');

    expect(getCSSVariableValue(VARIABLE, null)).toBe('0.5rem');
  });
});
