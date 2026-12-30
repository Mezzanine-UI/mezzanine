import { DropdownOption } from '@mezzanine-ui/core/dropdown/dropdown';
import '@testing-library/jest-dom';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import Button from '../Button';
import TextField from '../TextField';
import Dropdown from './Dropdown';

function getPopperContainer(container: Element | null = document.body) {
  return container!.querySelector('div[data-popper-placement]');
}

describe('<Dropdown />', () => {
  const mockOptions: DropdownOption[] = [
    { id: '1', name: 'Option 1' },
    { id: '2', name: 'Option 2' },
    { id: '3', name: 'Option 3' },
  ];

  describe('prop: children', () => {
    it('should render button children', () => {
      render(
        <Dropdown options={mockOptions}>
          <Button>Click me</Button>
        </Dropdown>,
      );
      expect(screen.getByText('Click me')).toBeInTheDocument();
    });

    it('should render input children', () => {
      render(
        <Dropdown options={mockOptions}>
          <TextField>
            <input placeholder="Search" />
          </TextField>
        </Dropdown>,
      );
      const input = screen.getByPlaceholderText('Search');
      expect(input).toBeInTheDocument();
    });

    it('should keep button semantics on a native button trigger (#503)', () => {
      render(
        <Dropdown options={mockOptions}>
          <button aria-label="More" type="button" />
        </Dropdown>,
      );
      const trigger = screen.getByRole('button', { name: 'More' });

      expect(trigger).not.toHaveAttribute('role');
      expect(trigger).not.toHaveAttribute('aria-autocomplete');
      expect(trigger).toHaveAttribute('aria-haspopup', 'listbox');
      expect(trigger).toHaveAttribute('aria-expanded', 'false');
      expect(trigger).toHaveAttribute('aria-controls');
    });

    it('should still give input triggers role="combobox"', () => {
      render(
        <Dropdown options={mockOptions}>
          <TextField>
            <input placeholder="Search" />
          </TextField>
        </Dropdown>,
      );

      expect(screen.getByRole('combobox')).toBeInTheDocument();
    });
  });

  describe('prop: inputPosition', () => {
    describe('outside mode', () => {
      it('should render trigger outside when inputPosition is outside', () => {
        render(
          <Dropdown options={mockOptions} inputPosition="outside">
            <Button>Trigger</Button>
          </Dropdown>,
        );
        expect(screen.getByText('Trigger')).toBeInTheDocument();
      });

      it('should open popper on trigger click', async () => {
        const user = userEvent.setup();
        render(
          <Dropdown options={mockOptions} inputPosition="outside">
            <Button>Trigger</Button>
          </Dropdown>,
        );
        const trigger = screen.getByText('Trigger');
        await user.click(trigger);
        await waitFor(() => {
          const popper = getPopperContainer();
          expect(popper).toBeInTheDocument();
        });
      });
    });

    describe('inside mode', () => {
      it('should render input inside when inputPosition is inside', () => {
        render(
          <Dropdown options={mockOptions} inputPosition="inside">
            <TextField>
              <input placeholder="Search" />
            </TextField>
          </Dropdown>,
        );
        const input = screen.getByPlaceholderText('Search');
        expect(input).toBeInTheDocument();
      });

      it('should open dropdown on input focus', async () => {
        const user = userEvent.setup();
        render(
          <Dropdown options={mockOptions} inputPosition="inside">
            <TextField>
              <input placeholder="Search" />
            </TextField>
          </Dropdown>,
        );
        const input = screen.getByPlaceholderText('Search');
        await user.click(input);
        await waitFor(() => {
          expect(screen.getByText('Option 1')).toBeInTheDocument();
        });
      });

      it('should close dropdown on blur', async () => {
        const user = userEvent.setup();
        render(
          <div>
            <Dropdown options={mockOptions} inputPosition="inside">
              <TextField>
                <input placeholder="Search" />
              </TextField>
            </Dropdown>
            <button>Outside</button>
          </div>,
        );
        const input = screen.getByPlaceholderText('Search');
        await user.click(input);
        await waitFor(() => {
          expect(screen.getByText('Option 1')).toBeInTheDocument();
        });
        const outsideButton = screen.getByText('Outside');
        await user.click(outsideButton);
        await waitFor(() => {
          expect(screen.queryByText('Option 1')).not.toBeInTheDocument();
        });
      });
    });
  });

  describe('focus of an inline trigger', () => {
    const list = () => screen.queryByRole('listbox');
    const active = () =>
      document.querySelector('.mzn-dropdown-item-card--keyboard-active')
        ?.textContent;

    const renderButton = () => {
      render(
        <Dropdown options={mockOptions} inputPosition="inside">
          <Button>Menu</Button>
        </Dropdown>,
      );
    };

    /** The trigger that stays once the leaving one is gone. */
    const settledTrigger = async (role: 'button' | 'combobox') => {
      await waitFor(() => expect(screen.getAllByRole(role)).toHaveLength(1));

      return screen.getByRole(role);
    };

    it('should not open when a button trigger is only focused', async () => {
      const user = userEvent.setup();

      renderButton();
      await user.tab();

      expect(screen.getByRole('button')).toHaveFocus();
      expect(list()).not.toBeInTheDocument();
    });

    it.each(['{Enter}', ' ', '{ArrowDown}', '{ArrowUp}'])(
      'should open on "%s" and keep the focus on the button',
      async (key) => {
        const user = userEvent.setup();

        renderButton();
        await user.tab();
        await user.keyboard(key);

        const trigger = await settledTrigger('button');

        expect(list()).toContainElement(trigger);
        expect(trigger).toHaveFocus();

        await user.keyboard('{ArrowDown}');

        expect(active()).toBe('Option 1');
      },
    );

    it('should scroll the active option into view', async () => {
      const scrollIntoView = jest
        .spyOn(Element.prototype, 'scrollIntoView')
        .mockImplementation(() => {});
      const user = userEvent.setup();

      renderButton();
      await user.tab();
      await user.keyboard('{Enter}');
      await settledTrigger('button');
      await user.keyboard('{ArrowDown}');

      await waitFor(() =>
        expect(scrollIntoView).toHaveBeenCalledWith({ block: 'nearest' }),
      );
      expect(scrollIntoView.mock.contexts[0]).toHaveTextContent('Option 1');
      scrollIntoView.mockRestore();
    });

    it('should keep the focus on the button after Escape', async () => {
      const user = userEvent.setup();

      renderButton();
      await user.click(screen.getByRole('button'));
      await settledTrigger('button');
      await user.keyboard('{Escape}');

      const trigger = await settledTrigger('button');

      expect(list()).not.toBeInTheDocument();
      expect(trigger).toHaveFocus();
    });

    it('should let the user type right after opening a text field', async () => {
      const user = userEvent.setup();
      const onVisibilityChange = jest.fn();

      render(
        <Dropdown
          inputPosition="inside"
          onVisibilityChange={onVisibilityChange}
          options={mockOptions}
        >
          <TextField>
            <input placeholder="Search" />
          </TextField>
        </Dropdown>,
      );
      await user.tab();
      await waitFor(() =>
        expect(screen.getAllByPlaceholderText('Search')).toHaveLength(1),
      );

      expect(list()).toBeInTheDocument();
      expect(onVisibilityChange.mock.calls).toEqual([[true]]);

      await user.keyboard('ab');

      expect(screen.getByPlaceholderText('Search')).toHaveValue('ab');
    });

    it('should not reopen a text field that Escape closed', async () => {
      const user = userEvent.setup();

      render(
        <Dropdown inputPosition="inside" options={mockOptions}>
          <TextField>
            <input placeholder="Search" />
          </TextField>
        </Dropdown>,
      );
      await user.tab();
      await waitFor(() =>
        expect(screen.getAllByPlaceholderText('Search')).toHaveLength(1),
      );
      await user.keyboard('{Escape}');

      await waitFor(() => expect(list()).not.toBeInTheDocument());
    });

    it('should not take the focus when the parent opens it', async () => {
      const { rerender } = render(
        <Dropdown inputPosition="inside" open={false} options={mockOptions}>
          <Button>Menu</Button>
        </Dropdown>,
      );

      rerender(
        <Dropdown inputPosition="inside" open options={mockOptions}>
          <Button>Menu</Button>
        </Dropdown>,
      );

      expect(await settledTrigger('button')).not.toHaveFocus();
    });
  });

  describe('prop: onOpen / onClose', () => {
    it('should call onOpen when dropdown opens', async () => {
      const user = userEvent.setup();
      const onOpen = jest.fn();
      render(
        <Dropdown options={mockOptions} onOpen={onOpen} inputPosition="outside">
          <Button>Trigger</Button>
        </Dropdown>,
      );
      const trigger = screen.getByText('Trigger');
      await user.click(trigger);
      await waitFor(() => {
        expect(onOpen).toHaveBeenCalled();
      });
    });

    it('should call onClose when dropdown closes', async () => {
      const user = userEvent.setup();
      const onClose = jest.fn();
      render(
        <div>
          <Dropdown
            options={mockOptions}
            onClose={onClose}
            inputPosition="outside"
          >
            <Button>Trigger</Button>
          </Dropdown>
          <button>Outside</button>
        </div>,
      );
      const trigger = screen.getByText('Trigger');
      await user.click(trigger);
      await waitFor(() => {
        expect(screen.getByText('Option 1')).toBeInTheDocument();
      });
      const outsideButton = screen.getByText('Outside');
      await user.click(outsideButton);
      await waitFor(() => {
        expect(onClose).toHaveBeenCalled();
      });
    });
  });

  describe('keyboard: Escape', () => {
    it('should close an open list with no options without letting Escape reach document (#550)', async () => {
      const user = userEvent.setup();
      const onClose = jest.fn();
      const documentKeyDown = jest.fn();

      render(
        <Dropdown inputPosition="outside" onClose={onClose} options={[]}>
          <Button>Trigger</Button>
        </Dropdown>,
      );

      const trigger = screen.getByText('Trigger');

      await user.click(trigger);
      await waitFor(() => {
        expect(
          trigger.closest('[aria-expanded]')?.getAttribute('aria-expanded'),
        ).toBe('true');
      });

      document.addEventListener('keydown', documentKeyDown);

      try {
        fireEvent.keyDown(trigger, { key: 'Escape' });
      } finally {
        document.removeEventListener('keydown', documentKeyDown);
      }

      await waitFor(() => {
        expect(onClose).toHaveBeenCalled();
      });
      expect(documentKeyDown).not.toHaveBeenCalled();
    });

    it('should close the open list without letting Escape reach document (#533)', async () => {
      const user = userEvent.setup();
      const onClose = jest.fn();
      const documentKeyDown = jest.fn();

      render(
        <Dropdown
          options={mockOptions}
          onClose={onClose}
          inputPosition="outside"
        >
          <Button>Trigger</Button>
        </Dropdown>,
      );

      const trigger = screen.getByText('Trigger');

      await user.click(trigger);
      await waitFor(() => {
        expect(screen.getByText('Option 1')).toBeInTheDocument();
      });

      document.addEventListener('keydown', documentKeyDown);

      try {
        fireEvent.keyDown(trigger, { key: 'Escape' });
      } finally {
        document.removeEventListener('keydown', documentKeyDown);
      }

      await waitFor(() => {
        expect(onClose).toHaveBeenCalled();
      });
      expect(documentKeyDown).not.toHaveBeenCalled();
    });

    it('should let Escape reach document when the list is closed', () => {
      const documentKeyDown = jest.fn();

      render(
        <Dropdown options={mockOptions} inputPosition="outside">
          <Button>Trigger</Button>
        </Dropdown>,
      );

      document.addEventListener('keydown', documentKeyDown);

      try {
        fireEvent.keyDown(screen.getByText('Trigger'), { key: 'Escape' });
      } finally {
        document.removeEventListener('keydown', documentKeyDown);
      }

      expect(documentKeyDown).toHaveBeenCalledTimes(1);
    });
  });

  describe('prop: onSelect', () => {
    it('should call onSelect when option is selected', async () => {
      const user = userEvent.setup();
      const onSelect = jest.fn();
      render(
        <Dropdown
          options={mockOptions}
          onSelect={onSelect}
          inputPosition="outside"
        >
          <Button>Trigger</Button>
        </Dropdown>,
      );
      const trigger = screen.getByText('Trigger');
      await user.click(trigger);
      await waitFor(() => {
        expect(screen.getByText('Option 1')).toBeInTheDocument();
      });
      const option = screen.getByText('Option 1');
      await user.click(option);
      expect(onSelect).toHaveBeenCalledWith(mockOptions[0]);
    });

    it('should close the uncontrolled menu after an option is clicked', async () => {
      const user = userEvent.setup();
      const onClose = jest.fn();
      const onSelect = jest.fn();
      render(
        <Dropdown
          inputPosition="outside"
          onClose={onClose}
          onSelect={onSelect}
          options={mockOptions}
        >
          <Button>Trigger</Button>
        </Dropdown>,
      );
      await user.click(screen.getByText('Trigger'));
      await waitFor(() => {
        expect(screen.getByText('Option 1')).toBeInTheDocument();
      });
      await user.click(screen.getByText('Option 1'));
      expect(onSelect).toHaveBeenCalledWith(mockOptions[0]);
      expect(onClose).toHaveBeenCalled();
      await waitFor(() => {
        expect(screen.queryByText('Option 1')).not.toBeInTheDocument();
      });
    });

    it('should keep the menu open after a click in multiple mode', async () => {
      const user = userEvent.setup();
      const onClose = jest.fn();
      render(
        <Dropdown
          inputPosition="outside"
          mode="multiple"
          onClose={onClose}
          options={mockOptions}
          value={[]}
        >
          <Button>Trigger</Button>
        </Dropdown>,
      );
      await user.click(screen.getByText('Trigger'));
      await waitFor(() => {
        expect(screen.getByText('Option 1')).toBeInTheDocument();
      });
      await user.click(screen.getByText('Option 1'));
      expect(onClose).not.toHaveBeenCalled();
      expect(screen.getByText('Option 1')).toBeInTheDocument();
    });

    it('should leave closing to the consumer when open is controlled', async () => {
      const user = userEvent.setup();
      const onVisibilityChange = jest.fn();
      render(
        <Dropdown
          inputPosition="outside"
          onVisibilityChange={onVisibilityChange}
          open
          options={mockOptions}
        >
          <Button>Trigger</Button>
        </Dropdown>,
      );
      await waitFor(() => {
        expect(screen.getByText('Option 1')).toBeInTheDocument();
      });
      await user.click(screen.getByText('Option 1'));
      expect(onVisibilityChange).not.toHaveBeenCalledWith(false);
    });

    it('should keep the menu open when a tree parent is clicked', async () => {
      const user = userEvent.setup();
      const onClose = jest.fn();
      const treeOptions: DropdownOption[] = [
        {
          id: '1',
          name: 'Parent',
          children: [{ id: '1-1', name: 'Child' }],
        },
      ];
      render(
        <Dropdown
          inputPosition="outside"
          onClose={onClose}
          options={treeOptions}
          type="tree"
        >
          <Button>Trigger</Button>
        </Dropdown>,
      );
      await user.click(screen.getByText('Trigger'));
      await waitFor(() => {
        expect(screen.getByText('Parent')).toBeInTheDocument();
      });
      await user.click(screen.getByText('Parent'));
      expect(onClose).not.toHaveBeenCalled();
      expect(screen.getByText('Parent')).toBeInTheDocument();
    });
  });

  describe('prop: activeIndex', () => {
    it('should use controlled activeIndex', () => {
      render(
        <Dropdown options={mockOptions} activeIndex={1} inputPosition="outside">
          <Button>Trigger</Button>
        </Dropdown>,
      );
      // Active index should be controlled
      expect(screen.getByText('Trigger')).toBeInTheDocument();
    });
  });

  describe('prop: disabled', () => {
    it('should disable options when disabled', async () => {
      const user = userEvent.setup();
      const onSelect = jest.fn();
      render(
        <Dropdown
          options={mockOptions}
          disabled={true}
          onSelect={onSelect}
          inputPosition="outside"
        >
          <Button>Trigger</Button>
        </Dropdown>,
      );
      const trigger = screen.getByText('Trigger');
      await user.click(trigger);
      await waitFor(() => {
        expect(screen.getByText('Option 1')).toBeInTheDocument();
      });
      const option = screen.getByText('Option 1');
      await user.click(option);
      expect(onSelect).not.toHaveBeenCalled();
    });
  });

  describe('prop: showDropdownActions', () => {
    it('should render actions when showDropdownActions is true', async () => {
      const user = userEvent.setup();
      render(
        <Dropdown
          options={mockOptions}
          showDropdownActions={true}
          onActionConfirm={jest.fn()}
          onActionCancel={jest.fn()}
          inputPosition="outside"
        >
          <Button>Trigger</Button>
        </Dropdown>,
      );
      const trigger = screen.getByText('Trigger');
      await user.click(trigger);
      await waitFor(() => {
        expect(screen.getByText('Cancel')).toBeInTheDocument();
        expect(screen.getByText('Confirm')).toBeInTheDocument();
      });
    });
  });

  describe('prop: placement', () => {
    it('should use placement for popper', async () => {
      const user = userEvent.setup();
      render(
        <Dropdown options={mockOptions} placement="top" inputPosition="outside">
          <Button>Trigger</Button>
        </Dropdown>,
      );
      const trigger = screen.getByText('Trigger');
      await user.click(trigger);
      await waitFor(() => {
        const popper = getPopperContainer();
        expect(popper).toBeInTheDocument();
      });
    });
  });

  describe('prop: flip', () => {
    it('should render popper when flip is enabled', async () => {
      const user = userEvent.setup();
      render(
        <Dropdown options={mockOptions} flip inputPosition="outside">
          <Button>Trigger</Button>
        </Dropdown>,
      );
      const trigger = screen.getByText('Trigger');
      await user.click(trigger);
      await waitFor(() => {
        const popper = getPopperContainer();
        expect(popper).toBeInTheDocument();
      });
    });
  });

  describe('prop: sameWidth', () => {
    it('should apply sameWidth middleware', async () => {
      const user = userEvent.setup();
      render(
        <Dropdown
          options={mockOptions}
          sameWidth={true}
          inputPosition="outside"
        >
          <Button>Trigger</Button>
        </Dropdown>,
      );
      const trigger = screen.getByText('Trigger');
      await user.click(trigger);
      await waitFor(() => {
        const popper = getPopperContainer();
        expect(popper).toBeInTheDocument();
      });
    });
  });

  describe('prop: isMatchInputValue', () => {
    it('should highlight matching text when isMatchInputValue is true', async () => {
      const user = userEvent.setup();
      render(
        <Dropdown
          options={mockOptions}
          isMatchInputValue={true}
          inputPosition="inside"
        >
          <TextField>
            {({ paddingClassName }) => (
              <input
                className={paddingClassName}
                placeholder="Search"
                defaultValue="Option"
              />
            )}
          </TextField>
        </Dropdown>,
      );
      const input = screen.getByPlaceholderText('Search');
      await user.click(input);
      await waitFor(() => {
        const listbox = screen.getByRole('listbox');
        expect(listbox).toBeInTheDocument();
      });
      // The highlight functionality is tested in highlightText.spec.ts
      // Here we just verify the dropdown opens correctly with isMatchInputValue
      expect(screen.getByText('Option 1')).toBeInTheDocument();
    });
  });

  describe('prop: type', () => {
    it('should render grouped options when type is grouped', async () => {
      const user = userEvent.setup();
      const groupedOptions: DropdownOption[] = [
        {
          id: 'group1',
          name: 'Group 1',
          children: [{ id: '1', name: 'Item 1' }],
        },
      ];
      render(
        <Dropdown
          options={groupedOptions}
          type="grouped"
          inputPosition="outside"
        >
          <Button>Trigger</Button>
        </Dropdown>,
      );
      const trigger = screen.getByText('Trigger');
      await user.click(trigger);
      await waitFor(() => {
        expect(screen.getByText('Group 1')).toBeInTheDocument();
        expect(screen.getByText('Item 1')).toBeInTheDocument();
      });
    });

    it('should render tree options when type is tree', async () => {
      const user = userEvent.setup();
      const treeOptions: DropdownOption[] = [
        {
          id: '1',
          name: 'Parent',
          children: [{ id: '1-1', name: 'Child' }],
        },
      ];
      render(
        <Dropdown options={treeOptions} type="tree" inputPosition="outside">
          <Button>Trigger</Button>
        </Dropdown>,
      );
      const trigger = screen.getByText('Trigger');
      await user.click(trigger);
      await waitFor(() => {
        expect(screen.getByText('Parent')).toBeInTheDocument();
      });
    });

    it('should pass toggleCheckedOnClick to dropdown items', async () => {
      const user = userEvent.setup();
      const onSelect = jest.fn();
      const treeOptions: DropdownOption[] = [
        {
          id: '1',
          name: 'Parent',
          showCheckbox: true,
          children: [{ id: '1-1', name: 'Child', showCheckbox: true }],
        },
      ];
      render(
        <Dropdown
          mode="multiple"
          onSelect={onSelect}
          options={treeOptions}
          toggleCheckedOnClick={true}
          type="tree"
          value={[]}
          inputPosition="outside"
        >
          <Button>Trigger</Button>
        </Dropdown>,
      );
      await user.click(screen.getByText('Trigger'));
      await waitFor(() => {
        expect(screen.getByText('Parent')).toBeInTheDocument();
      });

      await user.click(screen.getByText('Parent'));
      expect(onSelect).toHaveBeenCalledWith(
        expect.objectContaining({ id: '1' }),
      );
    });
  });

  describe('prop: onItemHover', () => {
    it('should call onItemHover when option is hovered', async () => {
      const user = userEvent.setup();
      const onItemHover = jest.fn();
      render(
        <Dropdown
          options={mockOptions}
          onItemHover={onItemHover}
          inputPosition="outside"
        >
          <Button>Trigger</Button>
        </Dropdown>,
      );
      const trigger = screen.getByText('Trigger');
      await user.click(trigger);
      await waitFor(() => {
        expect(screen.getByText('Option 1')).toBeInTheDocument();
      });
      const option = screen.getByText('Option 1');
      await user.hover(option);
      expect(onItemHover).toHaveBeenCalledWith(0);
    });
  });

  describe('click away', () => {
    it('should close dropdown when clicking outside', async () => {
      const user = userEvent.setup();
      render(
        <div>
          <Dropdown options={mockOptions} inputPosition="outside">
            <Button>Trigger</Button>
          </Dropdown>
          <button>Outside</button>
        </div>,
      );
      const trigger = screen.getByText('Trigger');
      await user.click(trigger);
      await waitFor(() => {
        expect(screen.getByText('Option 1')).toBeInTheDocument();
      });
      const outsideButton = screen.getByText('Outside');
      await user.click(outsideButton);
      await waitFor(() => {
        expect(screen.queryByText('Option 1')).not.toBeInTheDocument();
      });
    });
  });

  describe('prop: children with ref', () => {
    it('should merge refs correctly when children has ref', () => {
      const childRef = React.createRef<HTMLButtonElement>();
      render(
        <Dropdown options={mockOptions} inputPosition="outside">
          <Button ref={childRef}>Trigger</Button>
        </Dropdown>,
      );
      // 驗證 ref 被正確設置
      expect(childRef.current).toBeInstanceOf(HTMLButtonElement);
      expect(childRef.current?.textContent).toBe('Trigger');
    });

    it('should not log a ref warning when children has ref', () => {
      const errorSpy = jest.spyOn(console, 'error').mockImplementation();

      try {
        const childRef = React.createRef<HTMLButtonElement>();
        render(
          <Dropdown options={mockOptions} inputPosition="outside">
            <Button ref={childRef}>Trigger</Button>
          </Dropdown>,
        );
        // 驗證沒有觸發 React dev mode 的 ref 警告
        // （React 18: "`ref` is not a prop" / React 19: "Accessing element.ref was removed"）
        expect(errorSpy).not.toHaveBeenCalled();
      } finally {
        errorSpy.mockRestore();
      }
    });

    it('should call original onClick handler from children', async () => {
      const user = userEvent.setup();
      const handleClick = jest.fn();
      render(
        <Dropdown options={mockOptions} inputPosition="outside">
          <Button onClick={handleClick}>Trigger</Button>
        </Dropdown>,
      );
      const trigger = screen.getByText('Trigger');
      await user.click(trigger);
      // 驗證原始的 onClick 被調用
      expect(handleClick).toHaveBeenCalled();
      // 驗證 dropdown 也打開了
      await waitFor(() => {
        expect(screen.getByText('Option 1')).toBeInTheDocument();
      });
    });

    it('should call original onBlur handler from children in inline mode', async () => {
      const user = userEvent.setup();
      const handleBlur = jest.fn();
      render(
        <div>
          <Dropdown options={mockOptions} inputPosition="inside">
            <TextField>
              <input
                placeholder="Search"
                onBlur={handleBlur}
                data-testid="test-input"
              />
            </TextField>
          </Dropdown>
          <button>Outside</button>
        </div>,
      );
      const input = screen.getByTestId('test-input');
      await user.click(input);
      await waitFor(() => {
        expect(screen.getByText('Option 1')).toBeInTheDocument();
      });
      const outsideButton = screen.getByText('Outside');
      await user.click(outsideButton);
      await waitFor(() => {
        expect(handleBlur).toHaveBeenCalled();
      });
    });
  });

  describe('prop: loadingPosition', () => {
    it('should show full loading when loadingPosition is full and options are empty', async () => {
      const user = userEvent.setup();
      render(
        <Dropdown
          options={[]}
          status="loading"
          loadingPosition="full"
          inputPosition="outside"
        >
          <Button>Trigger</Button>
        </Dropdown>,
      );
      const trigger = screen.getByText('Trigger');
      await user.click(trigger);
      await waitFor(() => {
        // 驗證顯示完整 loading（使用預設文字 "Loading..."）
        expect(screen.getByText('Loading...')).toBeInTheDocument();
        // 驗證有 spinner icon
        const statusDiv = document.querySelector('.mzn-dropdown-status');
        expect(statusDiv).toBeInTheDocument();
      });
    });

    it('should show bottom loading when loadingPosition is bottom and options exist', async () => {
      const user = userEvent.setup();
      render(
        <Dropdown
          options={mockOptions}
          status="loading"
          loadingPosition="bottom"
          inputPosition="outside"
        >
          <Button>Trigger</Button>
        </Dropdown>,
      );
      const trigger = screen.getByText('Trigger');
      await user.click(trigger);
      await waitFor(() => {
        // 驗證選項存在
        expect(screen.getByText('Option 1')).toBeInTheDocument();
        expect(screen.getByText('Option 2')).toBeInTheDocument();
        expect(screen.getByText('Option 3')).toBeInTheDocument();
      });
      // 驗證底部 loading 存在（通過查找 loading-more class）
      await waitFor(() => {
        const loadingMore = document.querySelector(
          '.mzn-dropdown-loading-more',
        );
        expect(loadingMore).toBeInTheDocument();
        // 驗證底部 loading 中有 loading 文字
        expect(screen.getByText('Loading...')).toBeInTheDocument();
      });
    });

    it('should not show full loading when loadingPosition is bottom and options are empty', async () => {
      const user = userEvent.setup();
      render(
        <Dropdown
          options={[]}
          status="loading"
          loadingPosition="bottom"
          inputPosition="outside"
        >
          <Button>Trigger</Button>
        </Dropdown>,
      );
      const trigger = screen.getByText('Trigger');
      await user.click(trigger);
      await waitFor(() => {
        // loadingPosition='bottom' 且 options 為空時，不應該顯示 full status
        // 根據實作，當 options 為空且 loadingPosition='bottom' 時，shouldShowFullStatus 為 false
        // 所以不應該在 list 直接子層顯示 full status
        const fullStatus = document.querySelector(
          '.mzn-dropdown-list > .mzn-dropdown-status',
        );
        expect(fullStatus).not.toBeInTheDocument();
        // 應顯示底部 loading，避免空白狀態
        const loadingMore = document.querySelector(
          '.mzn-dropdown-loading-more',
        );
        expect(loadingMore).toBeInTheDocument();
        expect(screen.getByText('Loading...')).toBeInTheDocument();
      });
    });

    it('should use full as default loadingPosition', async () => {
      const user = userEvent.setup();
      render(
        <Dropdown options={[]} status="loading" inputPosition="outside">
          <Button>Trigger</Button>
        </Dropdown>,
      );
      const trigger = screen.getByText('Trigger');
      await user.click(trigger);
      await waitFor(() => {
        // 預設應該顯示完整 loading（使用預設文字 "Loading..."）
        expect(screen.getByText('Loading...')).toBeInTheDocument();
        const statusDiv = document.querySelector('.mzn-dropdown-status');
        expect(statusDiv).toBeInTheDocument();
      });
    });

    it('should show custom loadingText when provided', async () => {
      const user = userEvent.setup();
      render(
        <Dropdown
          options={[]}
          status="loading"
          loadingText="載入中..."
          inputPosition="outside"
        >
          <Button>Trigger</Button>
        </Dropdown>,
      );
      const trigger = screen.getByText('Trigger');
      await user.click(trigger);
      await waitFor(() => {
        // 驗證顯示自訂 loading 文字
        expect(screen.getByText('載入中...')).toBeInTheDocument();
      });
    });
  });
  describe('prop: shift', () => {
    const VIEWPORT_WIDTH = 1024;
    const MENU_WIDTH = 200;
    const MENU_HEIGHT = 100;
    /** anchor sits near the right edge — the menu would run past it */
    const ANCHOR_X = 880;

    const isPopper = (element: Element) =>
      element.hasAttribute('data-popper-placement');

    let offsetWidthDescriptor: PropertyDescriptor | undefined;
    let offsetHeightDescriptor: PropertyDescriptor | undefined;

    function domRect(x: number, y: number, width: number, height: number) {
      return {
        x,
        y,
        width,
        height,
        top: y,
        left: x,
        right: x + width,
        bottom: y + height,
        toJSON: () => {},
      } as DOMRect;
    }

    beforeEach(() => {
      // jsdom has no layout, so give floating-ui the geometry it needs:
      // a fixed viewport, an anchor near its right edge and a sized menu.
      Object.defineProperty(document.documentElement, 'clientWidth', {
        configurable: true,
        value: VIEWPORT_WIDTH,
      });
      Object.defineProperty(document.documentElement, 'clientHeight', {
        configurable: true,
        value: 768,
      });

      jest
        .spyOn(Element.prototype, 'getBoundingClientRect')
        .mockImplementation(function mockRect(this: Element) {
          if (this.hasAttribute('data-anchor')) {
            return domRect(ANCHOR_X, 200, 32, 32);
          }

          if (isPopper(this)) {
            return domRect(0, 0, MENU_WIDTH, MENU_HEIGHT);
          }

          return domRect(0, 0, 0, 0);
        });

      offsetWidthDescriptor = Object.getOwnPropertyDescriptor(
        HTMLElement.prototype,
        'offsetWidth',
      );
      offsetHeightDescriptor = Object.getOwnPropertyDescriptor(
        HTMLElement.prototype,
        'offsetHeight',
      );

      Object.defineProperty(HTMLElement.prototype, 'offsetWidth', {
        configurable: true,
        get(this: HTMLElement) {
          return isPopper(this) ? MENU_WIDTH : 0;
        },
      });
      Object.defineProperty(HTMLElement.prototype, 'offsetHeight', {
        configurable: true,
        get(this: HTMLElement) {
          return isPopper(this) ? MENU_HEIGHT : 0;
        },
      });
    });

    afterEach(() => {
      jest.restoreAllMocks();

      if (offsetWidthDescriptor) {
        Object.defineProperty(
          HTMLElement.prototype,
          'offsetWidth',
          offsetWidthDescriptor,
        );
      }

      if (offsetHeightDescriptor) {
        Object.defineProperty(
          HTMLElement.prototype,
          'offsetHeight',
          offsetHeightDescriptor,
        );
      }
    });

    // `undefined` leaves the prop unset so the component default applies.
    async function openAndReadMenuLeft(shift?: boolean) {
      const user = userEvent.setup();

      render(
        <Dropdown
          inputPosition="outside"
          options={mockOptions}
          placement="bottom-start"
          shift={shift}
        >
          <Button data-anchor>Trigger</Button>
        </Dropdown>,
      );

      await user.click(screen.getByText('Trigger'));

      const popper = await waitFor(() => {
        const found = getPopperContainer() as HTMLElement | null;

        expect(found).toBeInTheDocument();
        expect(found!.style.transform).not.toBe('');

        return found!;
      });

      const [, x] = /translate\((-?[\d.]+)px/.exec(popper.style.transform)!;

      return Number(x);
    }

    it('should keep the menu inside the viewport when shift is enabled', async () => {
      const left = await openAndReadMenuLeft(true);

      expect(left + MENU_WIDTH).toBeLessThanOrEqual(VIEWPORT_WIDTH);
    });

    it('should keep the menu inside the viewport by default', async () => {
      const left = await openAndReadMenuLeft();

      expect(left + MENU_WIDTH).toBeLessThanOrEqual(VIEWPORT_WIDTH);
    });

    it('should leave placement untouched when shift is explicitly disabled', async () => {
      const left = await openAndReadMenuLeft(false);

      // Opting out: `flip` only swaps sides on the main axis and nothing
      // corrects the cross axis, so the menu overflows the viewport.
      expect(left).toBe(ANCHOR_X);
      expect(left + MENU_WIDTH).toBeGreaterThan(VIEWPORT_WIDTH);
    });
  });
});
