import { DropdownOption } from '@mezzanine-ui/core/dropdown/dropdown';
import {
  CheckedFilledIcon,
  ChevronLeftIcon,
  ClockIcon,
  CloseIcon,
  DownloadIcon,
  InfoOutlineIcon,
  PlusIcon,
  UploadIcon,
} from '@mezzanine-ui/icons';
import { StoryObj } from '@storybook/react-webpack5';
import React, { useCallback, useEffect, useState } from 'react';
import Drawer, { DrawerProps } from '.';
import { Button, Modal, Typography } from '../index';

// Icon mapping for Storybook controls
const iconOptions = {
  None: undefined,
  Check: CheckedFilledIcon,
  ChevronLeft: ChevronLeftIcon,
  Close: CloseIcon,
  InfoOutline: InfoOutlineIcon,
  Plus: PlusIcon,
};

export default {
  component: Drawer,
  title: 'Feedback/Drawer',
};

const CustomComponent: React.FC<{ records: number[] }> = ({ records }) => {
  return (
    <div>
      {records.map((item) => (
        <div key={item}>{item}</div>
      ))}
    </div>
  );
};

export const Playground: StoryObj<DrawerProps> = {
  argTypes: {
    bottomGhostActionDisabled: {
      control: { type: 'boolean' },
      table: { category: 'Bottom Ghost Action' },
    },
    bottomGhostActionIcon: {
      control: { type: 'select' },
      mapping: iconOptions,
      options: Object.keys(iconOptions),
      table: { category: 'Bottom Ghost Action' },
    },
    bottomGhostActionIconType: {
      control: { type: 'select' },
      options: ['leading', 'trailing', 'icon-only'],
      table: { category: 'Bottom Ghost Action' },
    },
    bottomGhostActionLoading: {
      control: { type: 'boolean' },
      table: { category: 'Bottom Ghost Action' },
    },
    bottomGhostActionSize: {
      control: { type: 'select' },
      options: ['minor', 'main', 'major'],
      table: { category: 'Bottom Ghost Action' },
    },
    bottomGhostActionText: {
      control: { type: 'text' },
      table: { category: 'Bottom Ghost Action' },
    },
    bottomGhostActionVariant: {
      control: { type: 'select' },
      options: [
        'base-primary',
        'base-secondary',
        'base-ghost',
        'base-text-link',
      ],
      table: { category: 'Bottom Ghost Action' },
    },
    bottomPrimaryActionDisabled: {
      control: { type: 'boolean' },
      table: { category: 'Bottom Primary Action' },
    },
    bottomPrimaryActionIcon: {
      control: { type: 'select' },
      mapping: iconOptions,
      options: Object.keys(iconOptions),
      table: { category: 'Bottom Primary Action' },
    },
    bottomPrimaryActionIconType: {
      control: { type: 'select' },
      options: ['leading', 'trailing', 'icon-only'],
      table: { category: 'Bottom Primary Action' },
    },
    bottomPrimaryActionLoading: {
      control: { type: 'boolean' },
      table: { category: 'Bottom Primary Action' },
    },
    bottomPrimaryActionSize: {
      control: { type: 'select' },
      options: ['minor', 'main', 'major'],
      table: { category: 'Bottom Primary Action' },
    },
    bottomPrimaryActionText: {
      control: { type: 'text' },
      table: { category: 'Bottom Primary Action' },
    },
    bottomPrimaryActionVariant: {
      control: { type: 'select' },
      options: [
        'base-primary',
        'base-secondary',
        'base-ghost',
        'base-text-link',
      ],
      table: { category: 'Bottom Primary Action' },
    },
    bottomSecondaryActionDisabled: {
      control: { type: 'boolean' },
      table: { category: 'Bottom Secondary Action' },
    },
    bottomSecondaryActionIcon: {
      control: { type: 'select' },
      mapping: iconOptions,
      options: Object.keys(iconOptions),
      table: { category: 'Bottom Secondary Action' },
    },
    bottomSecondaryActionIconType: {
      control: { type: 'select' },
      options: ['leading', 'trailing', 'icon-only'],
      table: { category: 'Bottom Secondary Action' },
    },
    bottomSecondaryActionLoading: {
      control: { type: 'boolean' },
      table: { category: 'Bottom Secondary Action' },
    },
    bottomSecondaryActionSize: {
      control: { type: 'select' },
      options: ['minor', 'main', 'major'],
      table: { category: 'Bottom Secondary Action' },
    },
    bottomSecondaryActionText: {
      control: { type: 'text' },
      table: { category: 'Bottom Secondary Action' },
    },
    bottomSecondaryActionVariant: {
      control: { type: 'select' },
      options: [
        'base-primary',
        'base-secondary',
        'base-ghost',
        'base-text-link',
      ],
      table: { category: 'Bottom Secondary Action' },
    },
    disableCloseOnBackdropClick: {
      control: { type: 'boolean' },
      table: { category: 'Drawer Settings' },
    },
    disableCloseOnEscapeKeyDown: {
      control: { type: 'boolean' },
      table: { category: 'Drawer Settings' },
    },
    headerTitle: {
      control: { type: 'text' },
      table: { category: 'Drawer Settings' },
    },
    isBottomDisplay: {
      control: { type: 'boolean' },
      table: { category: 'Drawer Settings' },
    },
    isHeaderDisplay: {
      control: { type: 'boolean' },
      table: { category: 'Drawer Settings' },
    },
    size: {
      control: { type: 'radio' },
      options: ['narrow', 'medium', 'wide'],
      table: { category: 'Drawer Settings' },
    },
  },
  args: {
    bottomGhostActionDisabled: false,
    bottomGhostActionIcon: undefined,
    bottomGhostActionIconType: undefined,
    bottomGhostActionLoading: false,
    bottomGhostActionSize: undefined,
    bottomGhostActionText: '更多選項',
    bottomGhostActionVariant: 'base-ghost',
    bottomPrimaryActionDisabled: false,
    bottomPrimaryActionIcon: undefined,
    bottomPrimaryActionIconType: undefined,
    bottomPrimaryActionLoading: false,
    bottomPrimaryActionSize: undefined,
    bottomPrimaryActionText: '儲存變更',
    bottomPrimaryActionVariant: 'base-primary',
    bottomSecondaryActionDisabled: false,
    bottomSecondaryActionIcon: undefined,
    bottomSecondaryActionIconType: undefined,
    bottomSecondaryActionLoading: false,
    bottomSecondaryActionSize: undefined,
    bottomSecondaryActionText: '取消',
    bottomSecondaryActionVariant: 'base-secondary',
    disableCloseOnBackdropClick: false,
    disableCloseOnEscapeKeyDown: false,
    headerTitle: 'Drawer Title',
    isBottomDisplay: true,
    isHeaderDisplay: true,
    size: 'medium',
  },
  render: function Render({
    bottomGhostActionDisabled,
    bottomGhostActionIcon,
    bottomGhostActionIconType,
    bottomGhostActionLoading,
    bottomGhostActionSize,
    bottomGhostActionText,
    bottomGhostActionVariant,
    bottomPrimaryActionDisabled,
    bottomPrimaryActionIcon,
    bottomPrimaryActionIconType,
    bottomPrimaryActionLoading,
    bottomPrimaryActionSize,
    bottomPrimaryActionText,
    bottomPrimaryActionVariant,
    bottomSecondaryActionDisabled,
    bottomSecondaryActionIcon,
    bottomSecondaryActionIconType,
    bottomSecondaryActionLoading,
    bottomSecondaryActionSize,
    bottomSecondaryActionText,
    bottomSecondaryActionVariant,
    disableCloseOnBackdropClick,
    disableCloseOnEscapeKeyDown,
    headerTitle,
    isBottomDisplay,
    isHeaderDisplay,
    size,
  }) {
    const [open, setOpen] = useState(false);
    const [state, setState] = useState([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);

    useEffect(() => {
      setTimeout(() => {
        setState((prev) => [...prev.slice(0, 4)]);
      }, 2000);
    }, []);

    const handleClose = useCallback(() => setOpen(false), []);

    // Use state.length as key to force remount when list size changes
    const contentKey = state.length;

    const handleClick = () => {
      setOpen(true);
    };

    return (
      <>
        <Button onClick={() => handleClick()} variant="base-text-link">
          OPEN
        </Button>

        <Drawer
          bottomGhostActionDisabled={bottomGhostActionDisabled}
          bottomGhostActionIcon={bottomGhostActionIcon}
          bottomGhostActionIconType={bottomGhostActionIconType}
          bottomGhostActionLoading={bottomGhostActionLoading}
          bottomGhostActionSize={bottomGhostActionSize}
          bottomGhostActionText={bottomGhostActionText}
          bottomGhostActionVariant={bottomGhostActionVariant}
          bottomOnGhostActionClick={handleClose}
          bottomOnPrimaryActionClick={handleClose}
          bottomOnSecondaryActionClick={handleClose}
          bottomPrimaryActionDisabled={bottomPrimaryActionDisabled}
          bottomPrimaryActionIcon={bottomPrimaryActionIcon}
          bottomPrimaryActionIconType={bottomPrimaryActionIconType}
          bottomPrimaryActionLoading={bottomPrimaryActionLoading}
          bottomPrimaryActionSize={bottomPrimaryActionSize}
          bottomPrimaryActionText={bottomPrimaryActionText}
          bottomPrimaryActionVariant={bottomPrimaryActionVariant}
          bottomSecondaryActionDisabled={bottomSecondaryActionDisabled}
          bottomSecondaryActionIcon={bottomSecondaryActionIcon}
          bottomSecondaryActionIconType={bottomSecondaryActionIconType}
          bottomSecondaryActionLoading={bottomSecondaryActionLoading}
          bottomSecondaryActionSize={bottomSecondaryActionSize}
          bottomSecondaryActionText={bottomSecondaryActionText}
          bottomSecondaryActionVariant={bottomSecondaryActionVariant}
          contentKey={contentKey}
          disableCloseOnBackdropClick={disableCloseOnBackdropClick}
          disableCloseOnEscapeKeyDown={disableCloseOnEscapeKeyDown}
          headerTitle={headerTitle}
          isBottomDisplay={isBottomDisplay}
          isHeaderDisplay={isHeaderDisplay}
          onClose={handleClose}
          open={open}
          size={size}
        >
          <CustomComponent records={state} />
        </Drawer>
      </>
    );
  },
};

export const WithControlBar: StoryObj<DrawerProps> = {
  render: function Render() {
    const [open, setOpen] = useState(false);
    const [filter, setFilter] = useState('all');

    const handleClose = useCallback(() => setOpen(false), []);

    return (
      <>
        <Button onClick={() => setOpen(true)} variant="base-text-link">
          開啟 Drawer (預設控制列)
        </Button>

        <Drawer
          filterAreaAllRadioLabel="全部"
          filterAreaCustomButtonLabel="清除"
          filterAreaDefaultValue="all"
          filterAreaOnCustomButtonClick={() => alert('清除篩選')}
          filterAreaOnRadioChange={(e) => setFilter(e.target.value)}
          filterAreaReadRadioLabel="進行中"
          filterAreaShow
          filterAreaShowUnreadButton
          filterAreaUnreadRadioLabel="已完成"
          filterAreaValue={filter}
          headerTitle="內容篩選器"
          isHeaderDisplay
          onClose={handleClose}
          open={open}
          size="narrow"
        >
          <div style={{ padding: '16px' }}>
            <Typography variant="body">
              當前篩選:{' '}
              {filter === 'all'
                ? '全部'
                : filter === 'read'
                  ? '進行中'
                  : '已完成'}
            </Typography>
            <div style={{ marginTop: '16px' }}>
              <Typography variant="body">這是 Drawer 的內容區域</Typography>
            </div>
          </div>
        </Drawer>
      </>
    );
  },
};

export const WithControlBarButtonOnly: StoryObj<DrawerProps> = {
  render: function Render() {
    const [open, setOpen] = useState(false);

    const handleClose = useCallback(() => setOpen(false), []);

    return (
      <>
        <Button onClick={() => setOpen(true)} variant="base-text-link">
          開啟 Drawer (僅控制列按鈕)
        </Button>

        <Drawer
          filterAreaCustomButtonLabel="重置全部"
          filterAreaOnCustomButtonClick={() => alert('重置')}
          filterAreaShow
          headerTitle="設定"
          isHeaderDisplay
          onClose={handleClose}
          open={open}
          size="narrow"
        >
          <div style={{ padding: '16px' }}>
            <Typography variant="body">
              這個 Drawer 的控制列只有按鈕，沒有 Radio Group
            </Typography>
          </div>
        </Drawer>
      </>
    );
  },
};

export const WithBottomActionStates: StoryObj<DrawerProps> = {
  render: function Render() {
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleClose = useCallback(() => setOpen(false), []);

    const handleSubmit = useCallback(() => {
      setLoading(true);
      setTimeout(() => {
        setLoading(false);
        handleClose();
      }, 2000);
    }, [handleClose]);

    return (
      <>
        <Button onClick={() => setOpen(true)} variant="base-text-link">
          開啟 Drawer (按鈕狀態控制)
        </Button>

        <Drawer
          bottomGhostActionText="取消"
          bottomOnGhostActionClick={handleClose}
          bottomOnPrimaryActionClick={handleSubmit}
          bottomOnSecondaryActionClick={() => alert('返回上一步')}
          bottomPrimaryActionDisabled={loading}
          bottomPrimaryActionLoading={loading}
          bottomPrimaryActionText="提交"
          bottomSecondaryActionDisabled={loading}
          bottomSecondaryActionText="返回上一步"
          headerTitle="表單提交"
          isBottomDisplay
          isHeaderDisplay
          onClose={handleClose}
          open={open}
          size="medium"
        >
          <div style={{ padding: '16px' }}>
            <Typography variant="body">
              此範例展示如何使用 disabled 和 loading
              狀態來控制按鈕的行為和外觀。
            </Typography>
            <br />
            <Typography variant="body">
              點擊「提交」按鈕會顯示 loading 狀態，並在 2 秒後關閉 Drawer。
            </Typography>
          </div>
        </Drawer>
      </>
    );
  },
};

export const WithCustomButtonVariants: StoryObj<DrawerProps> = {
  render: function Render() {
    const [open, setOpen] = useState(false);

    const handleClose = useCallback(() => setOpen(false), []);

    return (
      <>
        <Button onClick={() => setOpen(true)} variant="base-text-link">
          開啟 Drawer (自訂按鈕樣式)
        </Button>

        <Drawer
          bottomGhostActionIcon={CloseIcon}
          bottomGhostActionIconType="leading"
          bottomGhostActionText="關閉"
          bottomGhostActionVariant="base-text-link"
          bottomOnGhostActionClick={handleClose}
          bottomOnPrimaryActionClick={handleClose}
          bottomOnSecondaryActionClick={handleClose}
          bottomPrimaryActionIcon={CheckedFilledIcon}
          bottomPrimaryActionIconType="trailing"
          bottomPrimaryActionSize="minor"
          bottomPrimaryActionText="確認"
          bottomSecondaryActionIcon={ChevronLeftIcon}
          bottomSecondaryActionIconType="leading"
          bottomSecondaryActionSize="minor"
          bottomSecondaryActionText="返回"
          headerTitle="自訂按鈕"
          isBottomDisplay
          isHeaderDisplay
          onClose={handleClose}
          open={open}
          size="medium"
        >
          <div style={{ padding: '16px' }}>
            <Typography variant="body">
              此範例展示如何自訂按鈕的 variant、size、icon 和 iconType。
            </Typography>
          </div>
        </Drawer>
      </>
    );
  },
};

export const WithModalWhileDrawerOpen: StoryObj<DrawerProps> = {
  render: function Render() {
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [modalOpen, setModalOpen] = useState(false);

    const handleDrawerClose = useCallback(() => {
      setDrawerOpen(false);
      setModalOpen(false);
    }, []);
    const handleModalClose = useCallback(() => setModalOpen(false), []);
    const handleModalConfirm = useCallback(() => {
      setModalOpen(false);
    }, []);

    return (
      <>
        <Button onClick={() => setDrawerOpen(true)} variant="base-text-link">
          開啟 Drawer (測試 Modal 互動)
        </Button>

        <Drawer
          headerTitle="Drawer 與 Modal 互動測試"
          isHeaderDisplay
          onClose={handleDrawerClose}
          open={drawerOpen}
          size="medium"
        >
          <div style={{ padding: '16px' }}>
            <Typography variant="body">
              點擊下方按鈕可以在 Drawer 中打開一個
              Modal，用於測試兩者的層級和互動關係。
            </Typography>
            <div style={{ marginTop: '16px' }}>
              <Button onClick={() => setModalOpen(true)} variant="base-primary">
                打開 Modal
              </Button>
            </div>
          </div>
        </Drawer>

        <Modal
          cancelText="取消"
          confirmText="確認"
          disableCloseOnBackdropClick={false}
          disableCloseOnEscapeKeyDown={false}
          modalStatusType="info"
          modalType="standard"
          onCancel={handleModalClose}
          onClose={handleModalClose}
          onConfirm={handleModalConfirm}
          open={modalOpen}
          showCancelButton
          showDismissButton
          showModalFooter
          showModalHeader
          size="regular"
          title="基本 Modal"
        >
          <Typography variant="body">
            這是一個從 Drawer 中打開的基本 Modal。
          </Typography>
          <br />
          <Typography variant="body">
            測試 z-index 和背景遮罩是否正常運作。
          </Typography>
        </Modal>
      </>
    );
  },
};

export const WithFilterBarDropdown: StoryObj<DrawerProps> = {
  render: function Render() {
    const [open, setOpen] = useState(false);
    const [selected, setSelected] = useState('');
    const handleClose = useCallback(() => setOpen(false), []);

    const filterOptions: DropdownOption[] = [
      { id: 'import', name: '匯入', icon: DownloadIcon },
      { id: 'export', name: '匯出', icon: UploadIcon, showUnderline: true },
      { id: 'past-version', name: '過去版本', icon: ClockIcon },
    ];

    return (
      <>
        <Button onClick={() => setOpen(true)} variant="base-text-link">
          開啟 Drawer (篩選 Dropdown)
        </Button>

        <Drawer
          filterAreaAllRadioLabel="今日"
          filterAreaReadRadioLabel="本月"
          filterAreaShow
          filterAreaOnSelect={(opt) => setSelected(opt.id)}
          filterAreaOptions={filterOptions}
          headerTitle="篩選器 Dropdown 示範"
          isHeaderDisplay
          onClose={handleClose}
          open={open}
          size="narrow"
        >
          <div style={{ padding: '16px' }}>
            <Typography variant="body">
              已選擇篩選：{selected || '（尚未選擇）'}
            </Typography>
          </div>
        </Drawer>
      </>
    );
  },
};

export const WithFilterAreaOnCustomButton: StoryObj<DrawerProps> = {
  render: function Render() {
    const [open, setOpen] = useState(false);
    const handleClose = useCallback(() => setOpen(false), []);

    return (
      <>
        <Button onClick={() => setOpen(true)} variant="base-text-link">
          開啟 Drawer (篩選 Dropdown)
        </Button>

        <Drawer
          filterAreaAllRadioLabel="今日"
          filterAreaReadRadioLabel="本月"
          filterAreaShow
          filterAreaOnCustomButtonClick={() => alert('清除篩選')}
          headerTitle="篩選器 Dropdown 示範"
          isHeaderDisplay
          onClose={handleClose}
          open={open}
          size="narrow"
        />
      </>
    );
  },
};

export const WithContentKeyAutoFallback: StoryObj<DrawerProps> = {
  render: function Render() {
    const [open, setOpen] = useState(false);
    const [state, setState] = useState([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);

    const handleClose = useCallback(() => setOpen(false), []);

    const handleReduceItems = useCallback(() => {
      setState((prev) => prev.slice(0, 3));
    }, []);

    const handleReset = useCallback(() => {
      setState([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    }, []);

    return (
      <>
        <Button onClick={() => setOpen(true)} variant="base-text-link">
          開啟 Drawer (自動清理機制測試)
        </Button>

        <Drawer
          headerTitle="自動清理機制測試"
          isHeaderDisplay
          onClose={handleClose}
          open={open}
          size="medium"
        >
          <div style={{ padding: '16px' }}>
            <Typography variant="body">目前項目數量: {state.length}</Typography>
            <Typography variant="body" style={{ marginTop: '8px' }}>
              沒有傳入 contentKey，但當 Drawer 重新開啟時會自動清理內容。
            </Typography>
            <div style={{ marginTop: '16px' }}>
              <Button
                onClick={handleReduceItems}
                size="minor"
                variant="base-secondary"
              >
                減少到 3 個項目
              </Button>
              <Button
                onClick={handleReset}
                size="minor"
                style={{ marginLeft: '8px' }}
                variant="base-secondary"
              >
                重置為 10 個項目
              </Button>
            </div>
            <div style={{ marginTop: '16px' }}>
              <CustomComponent records={state} />
            </div>
            <Typography variant="body" style={{ marginTop: '16px' }}>
              測試步驟:
              <br />
              1. 減少到 3 個項目（可能會看到殘留）
              <br />
              2. 關閉並重新開啟 Drawer（自動清理）
              <br />
              3. 應該只會看到 3 個項目
            </Typography>
          </div>
        </Drawer>
      </>
    );
  },
};
