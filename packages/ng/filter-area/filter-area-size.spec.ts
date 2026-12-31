import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import CalendarMethodsMoment from '@mezzanine-ui/core/calendarMethodsMoment';
import {
  MZN_CALENDAR_CONFIG,
  createCalendarConfig,
} from '@mezzanine-ui/ng/calendar';
import { MznFormField } from '@mezzanine-ui/ng/form';
import { MznAutocomplete } from '@mezzanine-ui/ng/autocomplete';
import { MznCascader } from '@mezzanine-ui/ng/cascader';
import { MznCheckbox } from '@mezzanine-ui/ng/checkbox';
import { MznDatePicker } from '@mezzanine-ui/ng/date-picker';
import { MznDateRangePicker } from '@mezzanine-ui/ng/date-range-picker';
import { MznDateTimePicker } from '@mezzanine-ui/ng/date-time-picker';
import { MznDateTimeRangePicker } from '@mezzanine-ui/ng/date-time-range-picker';
import { MznInput } from '@mezzanine-ui/ng/input';
import { MznMultipleDatePicker } from '@mezzanine-ui/ng/multiple-date-picker';
import { MznRadio, MznRadioGroup } from '@mezzanine-ui/ng/radio';
import { MznSelect } from '@mezzanine-ui/ng/select';
import { MznTextField } from '@mezzanine-ui/ng/text-field';
import { MznTimePicker } from '@mezzanine-ui/ng/time-picker';
import { MznTimeRangePicker } from '@mezzanine-ui/ng/time-range-picker';
import { MznToggle } from '@mezzanine-ui/ng/toggle';
import { MznFilterArea } from './filter-area.component';
import { MznFilterLine } from './filter-line.component';
import { MznFilter } from './filter.component';

const FIELDS = [
  ['mznAutocomplete', MznAutocomplete],
  ['mznCascader', MznCascader],
  ['mznCheckbox', MznCheckbox],
  ['mznDatePicker', MznDatePicker],
  ['mznDateRangePicker', MznDateRangePicker],
  ['mznDateTimePicker', MznDateTimePicker],
  ['mznDateTimeRangePicker', MznDateTimeRangePicker],
  ['mznInput', MznInput],
  ['mznMultipleDatePicker', MznMultipleDatePicker],
  ['mznRadio value="a"', MznRadio],
  ['mznRadioGroup', MznRadioGroup],
  ['mznSelect', MznSelect],
  ['mznTimePicker', MznTimePicker],
  ['mznTimeRangePicker', MznTimeRangePicker],
  ['mznToggle', MznToggle],
] as const;

@Component({ template: '' })
class FieldHost {}

describe('MznFilterArea size', () => {
  it('should reach a direct TextField of a form field', () => {
    TestBed.overrideComponent(FieldHost, {
      set: {
        imports: [
          MznFilter,
          MznFilterArea,
          MznFilterLine,
          MznFormField,
          MznTextField,
        ],
        template: `
          <div mznFilterArea size="sub">
            <div mznFilterLine>
              <div mznFilter>
                <div mznFormField name="a"><div mznTextField></div></div>
              </div>
            </div>
          </div>
        `,
      },
    });

    const fixture = TestBed.createComponent(FieldHost);

    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelector('.mzn-text-field').className,
    ).toContain('mzn-text-field--sub');
  });

  it.each(FIELDS)(
    'should reach a direct %s of a form field, unless it has its own',
    (selector, field) => {
      TestBed.configureTestingModule({
        providers: [
          {
            provide: MZN_CALENDAR_CONFIG,
            useValue: createCalendarConfig(CalendarMethodsMoment),
          },
        ],
      });
      TestBed.overrideComponent(FieldHost, {
        set: {
          imports: [
            field,
            MznFilter,
            MznFilterArea,
            MznFilterLine,
            MznFormField,
          ],
          template: `
            <div mznFilterArea size="sub">
              <div mznFilterLine>
                <div mznFilter>
                  <div mznFormField name="a"><div ${selector} class="direct"></div></div>
                  <div mznFormField name="b"><div ${selector} class="own" size="main"></div></div>
                  <div mznFormField name="c"><div><div ${selector} class="nested"></div></div></div>
                  <div ${selector} class="outside-field"></div>
                </div>
              </div>
            </div>
          `,
        },
      });

      const fixture = TestBed.createComponent(FieldHost);

      fixture.detectChanges();

      const sizeOf = (name: string): string =>
        fixture.debugElement
          .query(
            ({ componentInstance, nativeElement }) =>
              componentInstance instanceof field &&
              nativeElement.classList.contains(name),
          )
          .componentInstance.resolvedSize();

      expect(sizeOf('direct')).toBe('sub');
      expect(sizeOf('own')).toBe('main');
      expect(sizeOf('nested')).toBe('main');
      expect(sizeOf('outside-field')).toBe('main');
    },
  );
});
