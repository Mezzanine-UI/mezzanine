import { type RefAttributes, useState } from 'react';
import { ChevronDownIcon } from '@mezzanine-ui/icons';
import { breadcrumbItemClasses as classes } from '@mezzanine-ui/core/breadcrumb';
import { cx } from '../utils/cx';
import Icon from '../Icon';
import { Rotate } from '../Transition';
import Typography from '../Typography';
import type { BreadcrumbDropdownProps } from './typings';
import Dropdown from '../Dropdown';

function BreadcrumbDropdown({
  ref,
  ...props
}: BreadcrumbDropdownProps & RefAttributes<HTMLSpanElement>) {
  const {
    className,
    current,
    name,
    onClick,
    onVisibilityChange,
    open: openProp,
    options,
    ...rest
  } = props;

  const [_open, setOpen] = useState(false);
  const open = openProp ?? _open;

  // The list reports every opening and closing here, whether it keeps its own
  // state or follows `open`.
  const handleVisibilityChange = (nextOpen: boolean) => {
    setOpen(nextOpen);

    if (nextOpen) onClick?.();

    onVisibilityChange?.(nextOpen);
  };

  return (
    <span
      className={cx(
        classes.host,
        open && classes.expanded,
        current && classes.current,
        className,
      )}
      ref={ref}
    >
      <Dropdown
        placement="bottom-start"
        {...rest}
        onVisibilityChange={handleVisibilityChange}
        open={openProp}
        options={options}
      >
        <button className={classes.trigger} type="button">
          {name && (
            <Typography variant={current ? 'caption-highlight' : 'caption'}>
              {name}
            </Typography>
          )}

          <Rotate in={open}>
            <Icon className={classes.icon} icon={ChevronDownIcon} size={14} />
          </Rotate>
        </button>
      </Dropdown>
    </span>
  );
}

export default BreadcrumbDropdown;
