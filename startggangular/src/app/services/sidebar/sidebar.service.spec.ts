import { TestBed } from '@angular/core/testing';
import { SidebarService, SidebarItem, SidebarConfig } from './sidebar.service';

describe('SidebarService', () => {
  let service: SidebarService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SidebarService);
    // Clear localStorage before each test
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should have default configuration', () => {
    const config = service.getConfig();
    expect(config.isCollapsed).toBe(false);
    expect(config.theme).toBe('dark');
    expect(config.position).toBe('left');
    expect(config.width).toBe(280);
    expect(config.collapsedWidth).toBe(60);
  });

  it('should toggle collapse state', () => {
    const initialConfig = service.getConfig();
    expect(initialConfig.isCollapsed).toBe(false);

    service.toggleCollapse();
    const updatedConfig = service.getConfig();
    expect(updatedConfig.isCollapsed).toBe(true);

    service.toggleCollapse();
    const finalConfig = service.getConfig();
    expect(finalConfig.isCollapsed).toBe(false);
  });

  it('should update configuration', () => {
    const updates: Partial<SidebarConfig> = {
      theme: 'light',
      width: 320
    };

    service.updateConfig(updates);
    const config = service.getConfig();
    
    expect(config.theme).toBe('light');
    expect(config.width).toBe(320);
    expect(config.position).toBe('left'); // Should remain unchanged
  });

  it('should set theme', () => {
    service.setTheme('light');
    const config = service.getConfig();
    expect(config.theme).toBe('light');
  });

  it('should add new item', () => {
    const newItem: SidebarItem = {
      id: 'test-item',
      label: 'Test Item',
      icon: 'test',
      route: '/test'
    };

    service.addItem(newItem);
    const items = service.getItems();
    
    const addedItem = items.find(item => item.id === 'test-item');
    expect(addedItem).toBeTruthy();
    expect(addedItem?.label).toBe('Test Item');
  });

  it('should remove item', () => {
    const newItem: SidebarItem = {
      id: 'test-item',
      label: 'Test Item',
      icon: 'test',
      route: '/test'
    };

    service.addItem(newItem);
    let items = service.getItems();
    expect(items.find(item => item.id === 'test-item')).toBeTruthy();

    service.removeItem('test-item');
    items = service.getItems();
    expect(items.find(item => item.id === 'test-item')).toBeFalsy();
  });

  it('should update item', () => {
    const newItem: SidebarItem = {
      id: 'test-item',
      label: 'Test Item',
      icon: 'test',
      route: '/test'
    };

    service.addItem(newItem);
    service.updateItem('test-item', { label: 'Updated Test Item' });
    
    const items = service.getItems();
    const updatedItem = items.find(item => item.id === 'test-item');
    expect(updatedItem?.label).toBe('Updated Test Item');
  });

  it('should set active item', () => {
    expect(service.getActiveItem()).toBeNull();

    service.setActiveItem('dashboard');
    expect(service.getActiveItem()).toBe('dashboard');
  });

  it('should find item by id', () => {
    const items = service.getItems();
    const dashboardItem = service.findItem('dashboard');
    
    expect(dashboardItem).toBeTruthy();
    expect(dashboardItem?.id).toBe('dashboard');
    expect(dashboardItem?.label).toBe('Dashboard');
  });

  it('should toggle item expansion', () => {
    // Find an item with children
    const items = service.getItems();
    const tournamentsItem = items.find(item => item.id === 'tournaments');
    
    expect(tournamentsItem).toBeTruthy();
    expect(tournamentsItem?.children).toBeTruthy();

    // Toggle expansion
    service.toggleItemExpansion('tournaments');
    const updatedItems = service.getItems();
    const updatedTournamentsItem = updatedItems.find(item => item.id === 'tournaments');
    
    expect(updatedTournamentsItem?.isExpanded).toBe(true);
  });

  it('should expand all items', () => {
    service.expandAll();
    const items = service.getItems();
    
    const itemsWithChildren = items.filter(item => item.children && item.children.length > 0);
    itemsWithChildren.forEach(item => {
      expect(item.isExpanded).toBe(true);
    });
  });

  it('should collapse all items', () => {
    service.expandAll();
    service.collapseAll();
    
    const items = service.getItems();
    const itemsWithChildren = items.filter(item => item.children && item.children.length > 0);
    itemsWithChildren.forEach(item => {
      expect(item.isExpanded).toBe(false);
    });
  });

  it('should update item badge', () => {
    const badge = {
      text: '5',
      color: 'primary' as const
    };

    service.updateItemBadge('dashboard', badge);
    const item = service.findItem('dashboard');
    
    expect(item?.badge).toEqual(badge);
  });

  it('should clear item badge', () => {
    const badge = {
      text: '5',
      color: 'primary' as const
    };

    service.updateItemBadge('dashboard', badge);
    service.clearItemBadge('dashboard');
    
    const item = service.findItem('dashboard');
    expect(item?.badge).toBeUndefined();
  });

  it('should get item path', () => {
    const path = service.getItemPath('my-tournaments');
    
    expect(path.length).toBe(2);
    expect(path[0].id).toBe('tournaments');
    expect(path[1].id).toBe('my-tournaments');
  });
});