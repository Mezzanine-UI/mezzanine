import { DOCUMENT } from '@angular/common';
import { inject, Injectable } from '@angular/core';

/** 已註冊的 Portal 層級名稱。 */
export type PortalLayer = 'default' | 'alert';

const PORTAL_CONTAINER_ID = 'mzn-portal-container';
const ALERT_CONTAINER_ID = 'mzn-alert-container';

/**
 * 管理 Portal 容器元素的全域 singleton service。
 *
 * 在 `document.body` 下建立兩層容器：
 * - `#mzn-alert-container` — alert 層（置於最前）
 * - `#mzn-portal-container` — 預設層（置於最後）
 *
 * @example
 * ```ts
 * const registry = inject(MznPortalRegistry);
 * const container = registry.getContainer('default');
 * ```
 */
@Injectable({ providedIn: 'root' })
export class MznPortalRegistry {
  private readonly document = inject(DOCUMENT);

  private defaultContainer: HTMLElement | null = null;
  private alertContainer: HTMLElement | null = null;

  /** 取得指定層級的容器 DOM 元素。首次呼叫時自動建立。 */
  getContainer(layer: PortalLayer = 'default'): HTMLElement {
    const { alertContainer, defaultContainer } = this.ensureContainers();

    return layer === 'alert' ? alertContainer : defaultContainer;
  }

  private ensureContainers(): {
    alertContainer: HTMLElement;
    defaultContainer: HTMLElement;
  } {
    if (this.defaultContainer && this.alertContainer) {
      return {
        alertContainer: this.alertContainer,
        defaultContainer: this.defaultContainer,
      };
    }

    const body = this.document.body;

    const alertContainer =
      this.document.getElementById(ALERT_CONTAINER_ID) ??
      this.createContainer(ALERT_CONTAINER_ID, 'mzn-portal-alert');

    const defaultContainer =
      this.document.getElementById(PORTAL_CONTAINER_ID) ??
      this.createContainer(PORTAL_CONTAINER_ID, 'mzn-portal-default');

    if (!alertContainer.parentElement) {
      body.insertBefore(alertContainer, body.firstChild);
    }

    if (!defaultContainer.parentElement) {
      body.appendChild(defaultContainer);
    }

    this.alertContainer = alertContainer;
    this.defaultContainer = defaultContainer;

    return { alertContainer, defaultContainer };
  }

  private createContainer(id: string, className: string): HTMLElement {
    const el = this.document.createElement('div');

    el.id = id;
    el.classList.add(className);

    return el;
  }
}
