import { type RefAttributes, useState } from 'react';
import { breadcrumbOverflowMenuItemClasses as classes } from '@mezzanine-ui/core/breadcrumb';
import { ChevronRightIcon } from '@mezzanine-ui/icons';
import { cx } from '../utils/cx';
import Dropdown from '../Dropdown';
import Icon from '../Icon';
import Typography from '../Typography';
import type { BreadcrumbDropdownProps } from './typings';

function BreadcrumbOverflowMenuDropdown({
  ref,
  ...props
}: BreadcrumbDropdownProps & RefAttributes<HTMLSpanElement>) {
  const {
    className,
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
      className={cx(classes.host, open && classes.expanded, className)}
      ref={ref}
    >
      <Dropdown
        placement="right-start"
        {...rest}
        onVisibilityChange={handleVisibilityChange}
        open={openProp}
        options={options}
      >
        <button className={cx(classes.trigger)} type="button">
          <Typography variant={'label-primary'}>{name}</Typography>
          <Icon className={classes.icon} icon={ChevronRightIcon} size={16} />
        </button>
      </Dropdown>
    </span>
  );
}

export default BreadcrumbOverflowMenuDropdown;
