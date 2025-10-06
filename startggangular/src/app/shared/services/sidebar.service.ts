import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface SidebarItem {
  id: string;
  label: string;
  icon: string;
  route?: string;
  action?: () => void;
  children?: SidebarItem[];
  isActive?: boolean;
  isExpanded?: boolean;
  badge?: {
    text: string;
    color: 'primary' | 'secondary' | 'success' | 'warning' | 'danger';
  };
  permissions?: string[];
}

export interface SidebarConfig {
  isCollapsed: boolean;
  theme: 'light' | 'dark';
  position: 'left' | 'right';
  width: number;
  collapsedWidth: number;
}

@Injectable({
  providedIn: 'root'
})
export class SidebarService {
  private defaultConfig: SidebarConfig = {
    isCollapsed: false,
    theme: 'dark',
    position: 'left',
    width: 280,
    collapsedWidth: 60
  };

  private configSubject = new BehaviorSubject<SidebarConfig>(this.defaultConfig);
  private itemsSubject = new BehaviorSubject<SidebarItem[]>([]);
  private activeItemSubject = new BehaviorSubject<string | null>(null);

  public config$ = this.configSubject.asObservable();
  public items$ = this.itemsSubject.asObservable();
  public activeItem$ = this.activeItemSubject.asObservable();

  constructor() {
    this.loadConfig();
    this.initializeDefaultItems();
  }

  // Configuration methods
  getConfig(): SidebarConfig {
    return this.configSubject.value;
  }

  updateConfig(config: Partial<SidebarConfig>): void {
    const currentConfig = this.configSubject.value;
    const newConfig = { ...currentConfig, ...config };
    this.configSubject.next(newConfig);
    this.saveConfig(newConfig);
  }

  toggleCollapse(): void {
    const currentConfig = this.configSubject.value;
    this.updateConfig({ isCollapsed: !currentConfig.isCollapsed });
  }

  setTheme(theme: 'light' | 'dark'): void {
    this.updateConfig({ theme });
  }

  // Items management
  getItems(): SidebarItem[] {
    return this.itemsSubject.value;
  }

  setItems(items: SidebarItem[]): void {
    this.itemsSubject.next(items);
  }

  addItem(item: SidebarItem, parentId?: string): void {
    const items = [...this.itemsSubject.value];
    
    if (parentId) {
      this.addItemToParent(items, item, parentId);
    } else {
      items.push(item);
    }
    
    this.itemsSubject.next(items);
  }

  removeItem(itemId: string): void {
    const items = this.removeItemRecursive(this.itemsSubject.value, itemId);
    this.itemsSubject.next(items);
  }

  updateItem(itemId: string, updates: Partial<SidebarItem>): void {
    const items = this.updateItemRecursive(this.itemsSubject.value, itemId, updates);
    this.itemsSubject.next(items);
  }

  // Active item management
  setActiveItem(itemId: string): void {
    this.activeItemSubject.next(itemId);
    this.updateItemsActiveState(itemId);
  }

  getActiveItem(): string | null {
    return this.activeItemSubject.value;
  }

  // Expansion management
  toggleItemExpansion(itemId: string): void {
    const items = this.itemsSubject.value;
    const updatedItems = this.toggleExpansionRecursive(items, itemId);
    this.itemsSubject.next(updatedItems);
  }

  expandItem(itemId: string): void {
    this.updateItem(itemId, { isExpanded: true });
  }

  collapseItem(itemId: string): void {
    this.updateItem(itemId, { isExpanded: false });
  }

  expandAll(): void {
    const items = this.expandAllRecursive(this.itemsSubject.value);
    this.itemsSubject.next(items);
  }

  collapseAll(): void {
    const items = this.collapseAllRecursive(this.itemsSubject.value);
    this.itemsSubject.next(items);
  }

  // Badge management
  updateItemBadge(itemId: string, badge: SidebarItem['badge']): void {
    this.updateItem(itemId, { badge });
  }

  clearItemBadge(itemId: string): void {
    this.updateItem(itemId, { badge: undefined });
  }

  // Utility methods
  findItem(itemId: string): SidebarItem | null {
    return this.findItemRecursive(this.itemsSubject.value, itemId);
  }

  getItemPath(itemId: string): SidebarItem[] {
    const path: SidebarItem[] = [];
    this.getItemPathRecursive(this.itemsSubject.value, itemId, path);
    return path;
  }

  // Private methods
  private loadConfig(): void {
    const savedConfig = localStorage.getItem('sidebar-config');
    if (savedConfig) {
      try {
        const config = JSON.parse(savedConfig);
        this.configSubject.next({ ...this.defaultConfig, ...config });
      } catch (error) {
        console.warn('Failed to load sidebar config from localStorage');
      }
    }
  }

  private saveConfig(config: SidebarConfig): void {
    try {
      localStorage.setItem('sidebar-config', JSON.stringify(config));
    } catch (error) {
      console.warn('Failed to save sidebar config to localStorage');
    }
  }

  private initializeDefaultItems(): void {
    const defaultItems: SidebarItem[] = [
      {
        id: 'dashboard',
        label: 'Dashboard',
        icon: 'dashboard',
        route: '/dashboard'
      },
      {
        id: 'tournaments',
        label: 'Tournaments',
        icon: 'tournament',
        route: '/tournaments',
        children: [
          {
            id: 'my-tournaments',
            label: 'My Tournaments',
            icon: 'person',
            route: '/tournaments/my'
          },
          {
            id: 'browse-tournaments',
            label: 'Browse',
            icon: 'search',
            route: '/tournaments/browse'
          },
          {
            id: 'create-tournament',
            label: 'Create',
            icon: 'add',
            route: '/tournaments/create'
          }
        ]
      },
      {
        id: 'matches',
        label: 'Matches',
        icon: 'sports_esports',
        route: '/matches'
      },
      {
        id: 'profile',
        label: 'Profile',
        icon: 'account_circle',
        route: '/profile'
      }
    ];

    this.setItems(defaultItems);
  }

  private addItemToParent(items: SidebarItem[], item: SidebarItem, parentId: string): void {
    for (const parentItem of items) {
      if (parentItem.id === parentId) {
        if (!parentItem.children) {
          parentItem.children = [];
        }
        parentItem.children.push(item);
        return;
      }
      if (parentItem.children) {
        this.addItemToParent(parentItem.children, item, parentId);
      }
    }
  }

  private removeItemRecursive(items: SidebarItem[], itemId: string): SidebarItem[] {
    return items.filter(item => {
      if (item.id === itemId) {
        return false;
      }
      if (item.children) {
        item.children = this.removeItemRecursive(item.children, itemId);
      }
      return true;
    });
  }

  private updateItemRecursive(items: SidebarItem[], itemId: string, updates: Partial<SidebarItem>): SidebarItem[] {
    return items.map(item => {
      if (item.id === itemId) {
        return { ...item, ...updates };
      }
      if (item.children) {
        return {
          ...item,
          children: this.updateItemRecursive(item.children, itemId, updates)
        };
      }
      return item;
    });
  }

  private updateItemsActiveState(activeItemId: string): void {
    const items = this.updateActiveStateRecursive(this.itemsSubject.value, activeItemId);
    this.itemsSubject.next(items);
  }

  private updateActiveStateRecursive(items: SidebarItem[], activeItemId: string): SidebarItem[] {
    return items.map(item => {
      const isActive = item.id === activeItemId;
      const updatedItem = { ...item, isActive };
      
      if (item.children) {
        updatedItem.children = this.updateActiveStateRecursive(item.children, activeItemId);
      }
      
      return updatedItem;
    });
  }

  private toggleExpansionRecursive(items: SidebarItem[], itemId: string): SidebarItem[] {
    return items.map(item => {
      if (item.id === itemId) {
        return { ...item, isExpanded: !item.isExpanded };
      }
      if (item.children) {
        return {
          ...item,
          children: this.toggleExpansionRecursive(item.children, itemId)
        };
      }
      return item;
    });
  }

  private expandAllRecursive(items: SidebarItem[]): SidebarItem[] {
    return items.map(item => {
      const updatedItem = { ...item, isExpanded: true };
      if (item.children) {
        updatedItem.children = this.expandAllRecursive(item.children);
      }
      return updatedItem;
    });
  }

  private collapseAllRecursive(items: SidebarItem[]): SidebarItem[] {
    return items.map(item => {
      const updatedItem = { ...item, isExpanded: false };
      if (item.children) {
        updatedItem.children = this.collapseAllRecursive(item.children);
      }
      return updatedItem;
    });
  }

  private findItemRecursive(items: SidebarItem[], itemId: string): SidebarItem | null {
    for (const item of items) {
      if (item.id === itemId) {
        return item;
      }
      if (item.children) {
        const found = this.findItemRecursive(item.children, itemId);
        if (found) {
          return found;
        }
      }
    }
    return null;
  }

  private getItemPathRecursive(items: SidebarItem[], itemId: string, path: SidebarItem[]): boolean {
    for (const item of items) {
      path.push(item);
      
      if (item.id === itemId) {
        return true;
      }
      
      if (item.children && this.getItemPathRecursive(item.children, itemId, path)) {
        return true;
      }
      
      path.pop();
    }
    return false;
  }
}