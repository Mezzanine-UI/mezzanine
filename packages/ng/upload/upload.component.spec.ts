import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MznUpload } from './upload.component';

@Component({
  imports: [MznUpload],
  template: `
    <label for="cover">Cover</label>
    <div mznUpload id="cover" name="coverFile"></div>
    <div mznUpload [id]="boundId" [name]="boundName"></div>
  `,
})
class TestHostComponent {
  readonly boundId = 'bound';
  readonly boundName = 'boundFile';
}

describe('MznUpload id and name (as React)', () => {
  const setup = (): {
    element: HTMLElement;
    hosts: HTMLElement[];
    inputs: HTMLInputElement[];
  } => {
    const fixture = TestBed.createComponent(TestHostComponent);

    fixture.detectChanges();

    const element: HTMLElement = fixture.nativeElement;

    return {
      element,
      hosts: Array.from(element.querySelectorAll<HTMLElement>('[mznUpload]')),
      inputs: Array.from(
        element.querySelectorAll<HTMLInputElement>('input[type="file"]'),
      ),
    };
  };

  it('should pass id and name to the file input only', () => {
    const { hosts, inputs } = setup();

    expect(inputs.map(({ id, name }) => [id, name])).toEqual([
      ['cover', 'coverFile'],
      ['bound', 'boundFile'],
    ]);
    hosts.forEach((host) => {
      expect(host.hasAttribute('id')).toBe(false);
      expect(host.hasAttribute('name')).toBe(false);
    });
  });

  it('should let a label point at the file input', () => {
    const { element, inputs } = setup();

    expect(element.querySelector('label')?.control).toBe(inputs[0]);
    expect(element.querySelector('#cover')).toBe(inputs[0]);
  });
});
