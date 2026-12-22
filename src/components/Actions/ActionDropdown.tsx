import { Dropdown, type DropdownProps, type MenuProps } from 'antd';
import { memo, useCallback, useEffect, useState, type FC, type ReactNode } from 'react';

export interface ActionShortcut {
  key: string;
  disabled?: boolean;
  onTrigger?: () => void;
}

export const ActionMenuLabel: FC<{
  label: ReactNode;
  shortcut?: string;
}> = ({ label, shortcut }) => (
  <span className='dropdown-menu-label'>
    <span className='dropdown-menu-label__text'>{label}</span>
    {shortcut ? <kbd className='dropdown-menu-shortcut'>{shortcut}</kbd> : null}
  </span>
);

interface ActionDropdownProps {
  items: MenuProps['items'];
  shortcuts?: ActionShortcut[];
  trigger?: DropdownProps['trigger'];
  children: ReactNode;
}

export const ActionDropdown: FC<ActionDropdownProps> = memo(
  ({ items, shortcuts, trigger, children }) => {
    const [open, setOpen] = useState(false);

    const handleOpenChange = useCallback((nextOpen: boolean) => {
      setOpen(nextOpen);
    }, []);

    useEffect(() => {
      if (!open || !shortcuts?.length) return;

      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.metaKey || event.ctrlKey || event.altKey) return;

        const target = event.target as HTMLElement | null;
        if (
          target &&
          (target.tagName === 'INPUT' ||
            target.tagName === 'TEXTAREA' ||
            target.isContentEditable)
        ) {
          return;
        }

        const pressed = event.key.toLowerCase();
        const match = shortcuts.find(
          (shortcut) =>
            !shortcut.disabled &&
            shortcut.onTrigger &&
            shortcut.key.toLowerCase() === pressed
        );

        if (!match) return;

        event.preventDefault();
        event.stopPropagation();
        setOpen(false);
        match.onTrigger?.();
      };

      window.addEventListener('keydown', handleKeyDown, true);
      return () => window.removeEventListener('keydown', handleKeyDown, true);
    }, [open, shortcuts]);

    return (
      <Dropdown
        open={open}
        onOpenChange={handleOpenChange}
        menu={{ items }}
        trigger={trigger}
      >
        {children}
      </Dropdown>
    );
  }
);

ActionDropdown.displayName = 'ActionDropdown';
