"use client";

import { useState, useEffect } from "react";
import { PageWrapper } from "@/components/shared/page-wrapper";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import {
  Settings,
  Download,
  Bell,
  Plus,
  X,
  Tag,
  Shield,
  Printer,
  User,
  Building,
  FileText,
  Info,
  Palette,
  Globe,
  Clock,
  Users,
  Package,
  CreditCard,
  FileMinus,
  FilePlus,
  Truck,
  BookOpen,
  ArrowLeftRight,
  Receipt
} from "lucide-react";
import { mockData } from "@/lib/data";
import { getCategories, addCategory as addCategoryToLib, removeCategory as removeCategoryFromLib } from "@/lib/categories";
import { getWarrantyOptions, addWarrantyOption, removeWarrantyOption, WarrantyOption } from "@/lib/warranties";
import { InvoiceTemplatesManager } from "@/components/settings/invoice-templates-manager";
import { useToast } from "@/components/ui/toast";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useSystemSettings } from "@/lib/system-settings";
import { EnhancedDropdown } from "@/components/ui/unified-dropdown";
import { Breadcrumb, BreadcrumbItem } from "@/components/ui/breadcrumb";
import { Home, Settings as SettingsIcon } from "lucide-react";

type NotificationSettings = {
  lowStock: boolean;
  newOrders: boolean;
  duePayments: boolean;
};

export default function SettingsPage() {
  const { addToast } = useToast();
  const { settings: systemSettings, updateSettings } = useSystemSettings();
  const [activeTab, setActiveTab] = useState("main");
  const [notifications, setNotifications] = useState<NotificationSettings>({
    lowStock: true,
    newOrders: true,
    duePayments: true
  });
  const [isExporting, setIsExporting] = useState<string | null>(null);
  const [categories, setCategories] = useState<string[]>(getCategories());
  const [newCategory, setNewCategory] = useState("");
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [warrantyOptions, setWarrantyOptions] = useState<WarrantyOption[]>(getWarrantyOptions());
  const [newWarranty, setNewWarranty] = useState({ label: "", duration: "" });
  const [isAddingWarranty, setIsAddingWarranty] = useState(false);
  const [customerFieldRequirements, setCustomerFieldRequirements] = useState({
    email: 'optional',
    address: 'optional'
  });

  // Mock data for future integration
  const [selectedOrganization, setSelectedOrganization] = useState('RavenBooksTest');
  const [selectedUser, setSelectedUser] = useState('Razi');
  const [organizations] = useState([
    { id: '1', name: 'RavenBooksTest', status: 'Active' },
    { id: '2', name: 'RavenBooks Production', status: 'Inactive' },
    { id: '3', name: 'RavenBooks Development', status: 'Inactive' },
  ]);

  const [users] = useState([
    { id: '1', name: 'Razi', role: 'Admin', status: 'Active' },
    { id: '2', name: 'John Doe', role: 'Manager', status: 'Active' },
    { id: '3', name: 'Jane Smith', role: 'Staff', status: 'Inactive' },
  ]);

  const [preferences] = useState([
    { id: '1', name: 'Display Settings', description: 'Configure how data is displayed' },
    { id: '2', name: 'Notification Settings', description: 'Manage notification preferences' },
    { id: '3', name: 'Security Settings', description: 'Control access and permissions' },
  ]);

  // Generate breadcrumb items based on current tab
  const getBreadcrumbItems = (): BreadcrumbItem[] => {
    const items: BreadcrumbItem[] = [];

    // Add Settings breadcrumb that can navigate back to main settings
    if (activeTab !== 'main') {
      items.push({
        label: 'Settings',
        href: '#',
        icon: SettingsIcon,
        current: false,
        onClick: (event) => handleBreadcrumbClick(items[items.length - 1], event)
      });
    } else {
      items.push({ label: 'Settings', current: true, icon: SettingsIcon });
    }

    switch (activeTab) {
      case 'organization-profile':
        items.push({ label: 'Organization Profile', current: true });
        break;
      case 'switch-organization':
        items.push({ label: 'Switch Organization', current: true });
        break;
      case 'users':
        items.push({ label: 'Users', current: true });
        break;
      case 'preferences':
        items.push({ label: 'Preferences', current: true });
        break;
      case 'preferences-1':
        items.push({
          label: 'Preferences',
          href: '#',
          icon: SettingsIcon,
          onClick: (event) => handleBreadcrumbClick(items[items.length - 1], event)
        }, { label: 'Display Settings', current: true });
        break;
      case 'preferences-2':
        items.push({
          label: 'Preferences',
          href: '#',
          icon: SettingsIcon,
          onClick: (event) => handleBreadcrumbClick(items[items.length - 1], event)
        }, { label: 'Notification Settings', current: true });
        break;
      case 'preferences-3':
        items.push({
          label: 'Preferences',
          href: '#',
          icon: SettingsIcon,
          onClick: (event) => handleBreadcrumbClick(items[items.length - 1], event)
        }, { label: 'Security Settings', current: true });
        break;
      case 'invoice-settings':
        items.push({ label: 'Invoice Settings', current: true });
        break;
      case 'custom-fields':
        items.push({ label: 'Custom Fields', current: true });
        break;
      case 'customer-prefix':
        items.push({ label: 'Customer Prefix', current: true });
        break;
      case 'warranty-tags':
        items.push({ label: 'Warranty Tags', current: true });
        break;
      case 'categories':
        items.push({ label: 'Categories', current: true });
        break;
      case 'pdf-templates':
        items.push({ label: 'PDF Template Customization', current: true });
        break;
      case 'sender-email':
        items.push({ label: 'Sender Email Preferences', current: true });
        break;
      case 'data-export':
        items.push({ label: 'Data Export', current: true });
        break;
      default:
        // For main settings or any other tab, just show Settings as current
        items[1].current = true;
        break;
    }

    return items;
  };

  // Handle breadcrumb navigation
  const handleBreadcrumbClick = (item: BreadcrumbItem, event?: React.MouseEvent) => {
    if (item.href === '#') {
      event?.preventDefault();
      // If we're on a preferences detail page, go back to preferences list
      if (activeTab.startsWith('preferences-')) {
        setActiveTab('preferences');
      } else {
        setActiveTab('main');
      }
    }
  };

  // Export functions
  const handleExport = async (type: string) => {
    setIsExporting(type);

    try {
      let data;
      let filename;

      switch (type) {
        case 'customers':
          data = mockData.customers;
          filename = 'customers.json';
          break;
        case 'orders':
          data = mockData.orders;
          filename = 'orders.json';
          break;
        case 'products':
          data = mockData.products;
          filename = 'products.json';
          break;
        case 'all':
          data = mockData;
          filename = 'all-data.json';
          break;
        default:
          throw new Error('Unknown export type');
      }

      // Validate data exists
      if (!data || (Array.isArray(data) && data.length === 0)) {
        throw new Error(`No ${type} data available to export`);
      }

      // Create and download file
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      addToast({
        type: 'success',
        title: 'Export Successful',
        description: `${type.charAt(0).toUpperCase() + type.slice(1)} data exported successfully!`
      });
    } catch (error) {
      console.error(`Error exporting ${type}:`, error);
      addToast({
        type: 'error',
        title: 'Export Failed',
        description: `Failed to export ${type}. Please try again.`
      });
    } finally {
      setIsExporting(null);
    }
  };
  
  // Notification functions
  const toggleNotification = (type: keyof NotificationSettings) => {
    const newValue = !notifications[type]; // Get the new value first
    setNotifications(prev => ({
      ...prev,
      [type]: newValue
    }));
    addToast({
      type: 'success',
      title: 'Notification Updated',
      description: `${type} notifications ${newValue ? 'enabled' : 'disabled'}` // Use new value
    });
  };

  // Category functions
  const addCategory = () => {
    if (newCategory.trim() && !categories.includes(newCategory.trim())) {
      const updatedCategories = [...categories, newCategory.trim()];
      setCategories(updatedCategories);
      addCategoryToLib(newCategory.trim());
      setNewCategory("");
      setIsAddingCategory(false);
      addToast({
        type: 'success',
        title: 'Category Added',
        description: `"${newCategory.trim()}" category added successfully!`
      });
    } else {
      addToast({
        type: 'error',
        title: 'Invalid Category',
        description: 'Category already exists or is empty!'
      });
    }
  };

  const removeCategory = (categoryToRemove: string) => {
    const confirmed = confirm(`Are you sure you want to remove the "${categoryToRemove}" category?`);
    if (confirmed) {
      const updatedCategories = categories.filter(cat => cat !== categoryToRemove);
      setCategories(updatedCategories);
      removeCategoryFromLib(categoryToRemove);
      addToast({
        type: 'success',
        title: 'Category Removed',
        description: `"${categoryToRemove}" category removed successfully!`
      });
    }
  };

  // Warranty functions
  const addWarranty = () => {
    if (newWarranty.label.trim() && newWarranty.duration.trim()) {
      const value = newWarranty.label.toLowerCase().replace(/\s+/g, '-');
      const id = `${value}-${Date.now()}`;
      const newOption: WarrantyOption = {
        id,
        label: newWarranty.label,
        duration: newWarranty.duration,
        value
      };
      
      const updatedWarranties = [...warrantyOptions, newOption];
      setWarrantyOptions(updatedWarranties);
      addWarrantyOption(newOption);
      setNewWarranty({ label: "", duration: "" });
      setIsAddingWarranty(false);
      addToast({
        type: 'success',
        title: 'Warranty Added',
        description: `"${newWarranty.label}" warranty option added successfully!`
      });
    } else {
      addToast({
        type: 'error',
        title: 'Invalid Warranty',
        description: 'Please enter both label and duration!'
      });
    }
  };

  const removeWarranty = (warrantyId: string) => {
    const warrantyToRemove = warrantyOptions.find(w => w.id === warrantyId);
    if (warrantyToRemove) {
      const confirmed = confirm(`Are you sure you want to remove the "${warrantyToRemove.label}" warranty option?`);
      if (confirmed) {
        const updatedWarranties = warrantyOptions.filter(w => w.id !== warrantyId);
        setWarrantyOptions(updatedWarranties);
        removeWarrantyOption(warrantyId);
        addToast({
          type: 'success',
          title: 'Warranty Removed',
          description: `"${warrantyToRemove.label}" warranty option removed successfully!`
        });
      }
    }
  };

  return (
    <PageWrapper className="!space-y-0 !p-0 !pt-0 md:!p-0 md:!pt-0">
      {/* Breadcrumb Navigation - Only show when not on main settings page */}
      {activeTab !== 'main' && (
        <div className="px-4 py-3 border-b bg-gray-50/50 dark:bg-gray-800/50">
          <Breadcrumb items={getBreadcrumbItems()} />
        </div>
      )}
      <div className="space-y-2">
        {/* Organization Profile - 3 Cards */}
        {activeTab === 'organization-profile' && (
          <div className="space-y-6">
            <div className="grid gap-6 md:grid-cols-3">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Basic Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium">Organization Name</Label>
                    <Input placeholder="Raven Books" className="mt-1" />
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Industry</Label>
                    <Input placeholder="Bookstore & Inventory Management" className="mt-1" />
                  </div>
                  <Button className="w-full">Save Changes</Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Contact Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium">Email</Label>
                    <Input placeholder="contact@ravenbooks.com" className="mt-1" />
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Phone</Label>
                    <Input placeholder="+1 (555) 123-4567" className="mt-1" />
                  </div>
                  <Button className="w-full">Update Contact</Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Business Hours</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium">Opening Time</Label>
                    <Input type="time" defaultValue="09:00" className="mt-1" />
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Closing Time</Label>
                    <Input type="time" defaultValue="18:00" className="mt-1" />
                  </div>
                  <Button className="w-full">Set Hours</Button>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* Switch Organization - List View */}
        {activeTab === 'switch-organization' && (
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" onClick={() => setActiveTab('main')}>
                ← Back to Settings
              </Button>
              <h2 className="text-lg font-semibold">Switch Organization</h2>
            </div>
            <div className="space-y-1">
              {organizations.map((org, index) => (
                <div key={org.id}>
                  <button
                    className={`w-full flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors ${
                      selectedOrganization === org.name ? 'bg-primary/5 border border-primary/20' : ''
                    }`}
                    onClick={() => setSelectedOrganization(org.name)}
                  >
                    <div className="flex items-center space-x-3">
                      <div className={`w-4 h-4 rounded-full border-2 ${
                        selectedOrganization === org.name ? 'border-primary bg-primary' : 'border-gray-300'
                      }`}>
                        {selectedOrganization === org.name && (
                          <div className="w-full h-full rounded-full bg-white scale-50"></div>
                        )}
                      </div>
                      <div className="text-left">
                        <div className="font-medium text-gray-900 dark:text-white">{org.name}</div>
                        <div className={`text-sm ${org.status === 'Active' ? 'text-green-600' : 'text-gray-500'}`}>
                          {org.status}
                        </div>
                      </div>
                    </div>
                  </button>
                  {index < organizations.length - 1 && (
                    <div className="px-4">
                      <div className="h-px bg-gray-200 dark:bg-gray-700"></div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Users - List View */}
        {activeTab === 'users' && (
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" onClick={() => setActiveTab('main')}>
                ← Back to Settings
              </Button>
              <h2 className="text-lg font-semibold">Users</h2>
            </div>
            <div className="space-y-1">
              {users.map((user, index) => (
                <div key={user.id}>
                  <button
                    className={`w-full flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors ${
                      selectedUser === user.name ? 'bg-primary/5 border border-primary/20' : ''
                    }`}
                    onClick={() => setSelectedUser(user.name)}
                  >
                    <div className="flex items-center space-x-3">
                      <div className={`w-4 h-4 rounded-full border-2 ${
                        selectedUser === user.name ? 'border-primary bg-primary' : 'border-gray-300'
                      }`}>
                        {selectedUser === user.name && (
                          <div className="w-full h-full rounded-full bg-white scale-50"></div>
                        )}
                      </div>
                      <div className="text-left">
                        <div className="font-medium text-gray-900 dark:text-white">{user.name}</div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">
                          <span className={user.status === 'Active' ? 'text-green-600' : 'text-red-600'}>
                            {user.status}
                          </span>
                          {' • '}
                          <span className="text-blue-600">{user.role}</span>
                        </div>
                      </div>
                    </div>
                  </button>
                  {index < users.length - 1 && (
                    <div className="px-4">
                      <div className="h-px bg-gray-200 dark:bg-gray-700"></div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Preferences - List View with 3 Mock Cards */}
        {activeTab === 'preferences' && (
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" onClick={() => setActiveTab('main')}>
                ← Back to Settings
              </Button>
              <h2 className="text-lg font-semibold">Preferences</h2>
            </div>
            <div className="space-y-1">
              {preferences.map((pref, index) => (
                <div key={pref.id}>
                  <button
                    className="w-full flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                    onClick={() => setActiveTab(`preferences-${pref.id}`)}
                  >
                    <div className="flex items-center space-x-3">
                      <Settings className="h-4 w-4 text-gray-600 dark:text-gray-300" />
                      <div className="text-left">
                        <div className="font-medium text-gray-900 dark:text-white">{pref.name}</div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">{pref.description}</div>
                      </div>
                    </div>
                    
                  </button>
                  {index < preferences.length - 1 && (
                    <div className="px-4">
                      <div className="h-px bg-gray-200 dark:bg-gray-700"></div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Preferences Detail Cards */}
        {preferences.map(pref => (
          <div key={`pref-${pref.id}`} className={`space-y-6 ${activeTab === `preferences-${pref.id}` ? 'block' : 'hidden'}`}>
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" onClick={() => setActiveTab('preferences')}>
                ← Back to Preferences
              </Button>
              <h2 className="text-lg font-semibold">{pref.name}</h2>
            </div>
            <div className="grid gap-6 md:grid-cols-3">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Display Options</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium">Theme</Label>
                    <select className="w-full mt-1 p-2 border rounded-md">
                      <option>Light</option>
                      <option>Dark</option>
                      <option>Auto</option>
                    </select>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Language</Label>
                    <select className="w-full mt-1 p-2 border rounded-md">
                      <option>English</option>
                      <option>Spanish</option>
                      <option>French</option>
                    </select>
                  </div>
                  <Button className="w-full">Apply Settings</Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Layout Preferences</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium">Items per page</Label>
                    <select className="w-full mt-1 p-2 border rounded-md">
                      <option>10</option>
                      <option>25</option>
                      <option>50</option>
                      <option>100</option>
                    </select>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Table density</Label>
                    <select className="w-full mt-1 p-2 border rounded-md">
                      <option>Compact</option>
                      <option>Comfortable</option>
                      <option>Spacious</option>
                    </select>
                  </div>
                  <Button className="w-full">Save Layout</Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Advanced Options</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Auto-save</span>
                    <input type="checkbox" defaultChecked className="rounded" />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Show tooltips</span>
                    <input type="checkbox" defaultChecked className="rounded" />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Enable animations</span>
                    <input type="checkbox" defaultChecked className="rounded" />
                  </div>
                  <Button className="w-full">Update Preferences</Button>
                </CardContent>
              </Card>
            </div>
          </div>
        ))}

        {/* Main Settings View */}
        {activeTab === 'main' && (
          <div>
            <div className="space-y-1">
              {/* Organization Profile */}
              <button
                className="w-full flex items-center justify-between p-3 pl-6 w-full h-auto rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 hover:bg-accent hover:text-accent-foreground"
                onClick={() => setActiveTab('organization-profile')}
              >
                <div className="flex items-center gap-3 text-sm font-medium">
                  <Building className="h-4 w-4 shrink-0" />
                  <span className="truncate">Organization Profile</span>
                </div>
              </button>

              {/* Switch Organization */}
              <button
                className="w-full flex items-center justify-between p-3 pl-6 w-full h-auto rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 hover:bg-accent hover:text-accent-foreground"
                onClick={() => setActiveTab('switch-organization')}
              >
                <div className="flex items-center gap-3 text-sm font-medium">
                  <ArrowLeftRight className="h-4 w-4 shrink-0" />
                  <span className="truncate">Switch Organization</span>
                </div>
              </button>

              {/* Usage Stats */}
              <button className="w-full flex items-center justify-between p-3 pl-6 w-full h-auto rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 hover:bg-accent hover:text-accent-foreground">
                <div className="flex items-center gap-3 text-sm font-medium">
                  <FileText className="h-4 w-4 shrink-0" />
                  <span className="truncate">Usage Stats</span>
                </div>
              </button>

              {/* Users */}
              <button
                className="w-full flex items-center justify-between p-3 pl-6 w-full h-auto rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 hover:bg-accent hover:text-accent-foreground"
                onClick={() => setActiveTab('users')}
              >
                <div className="flex items-center gap-3 text-sm font-medium">
                  <Users className="h-4 w-4 shrink-0" />
                  <span className="truncate">Users</span>
                </div>
                
              </button>

              {/* Preferences */}
              <button
                className="w-full flex items-center justify-between p-3 pl-6 w-full h-auto rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 hover:bg-accent hover:text-accent-foreground"
                onClick={() => setActiveTab('preferences')}
              >
                <div className="flex items-center gap-3 text-sm font-medium">
                  <Settings className="h-4 w-4 shrink-0" />
                  <span className="truncate">Preferences</span>
                </div>
                
              </button>

              {/* Separator */}
              <div className="py-2">
                <div className="h-px bg-border"></div>
              </div>

              {/* Invoice Settings */}
              <button className="w-full flex items-center justify-between p-3 pl-6 w-full h-auto rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 hover:bg-accent hover:text-accent-foreground">
                <div className="flex items-center gap-3 text-sm font-medium">
                  <Printer className="h-4 w-4 shrink-0" />
                  <span className="truncate">Invoice Settings</span>
                </div>
                
              </button>

              {/* Custom Fields */}
              <button className="w-full flex items-center justify-between p-3 pl-6 w-full h-auto rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 hover:bg-accent hover:text-accent-foreground">
                <div className="flex items-center gap-3 text-sm font-medium">
                  <Tag className="h-4 w-4 shrink-0" />
                  <span className="truncate">Custom Fields</span>
                </div>
                
              </button>

              {/* Customer Prefix */}
              <button className="w-full flex items-center justify-between p-3 pl-6 w-full h-auto rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 hover:bg-accent hover:text-accent-foreground">
                <div className="flex items-center gap-3 text-sm font-medium">
                  <User className="h-4 w-4 shrink-0" />
                  <span className="truncate">Customer Prefix</span>
                </div>
                
              </button>

              {/* Warranty Tags */}
              <button className="w-full flex items-center justify-between p-3 pl-6 w-full h-auto rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 hover:bg-accent hover:text-accent-foreground">
                <div className="flex items-center gap-3 text-sm font-medium">
                  <Shield className="h-4 w-4 shrink-0" />
                  <span className="truncate">Warranty Tags</span>
                </div>
                
              </button>

              {/* Categories */}
              <button className="w-full flex items-center justify-between p-3 pl-6 w-full h-auto rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 hover:bg-accent hover:text-accent-foreground">
                <div className="flex items-center gap-3 text-sm font-medium">
                  <Package className="h-4 w-4 shrink-0" />
                  <span className="truncate">Categories</span>
                </div>
                
              </button>

              {/* Separator */}
              <div className="py-2">
                <div className="h-px bg-border"></div>
              </div>

              {/* PDF Template Customization */}
              <button className="w-full flex items-center justify-between p-3 pl-6 w-full h-auto rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 hover:bg-accent hover:text-accent-foreground">
                <div className="flex items-center gap-3 text-sm font-medium">
                  <FileText className="h-4 w-4 shrink-0" />
                  <span className="truncate">PDF Template Customization</span>
                </div>
                
              </button>

              {/* Sender Email Preferences */}
              <button className="w-full flex items-center justify-between p-3 pl-6 w-full h-auto rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 hover:bg-accent hover:text-accent-foreground">
                <div className="flex items-center gap-3 text-sm font-medium">
                  <Bell className="h-4 w-4 shrink-0" />
                  <span className="truncate">Sender Email Preferences</span>
                </div>
                
              </button>

              {/* Data Export */}
              <button className="w-full flex items-center justify-between p-3 pl-6 w-full h-auto rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 hover:bg-accent hover:text-accent-foreground">
                <div className="flex items-center gap-3 text-sm font-medium">
                  <Download className="h-4 w-4 shrink-0" />
                  <span className="truncate">Data Export</span>
                </div>
                
              </button>
            </div>

            {/* Desktop Card View - Hidden on Mobile */}
            <div className="hidden lg:block space-y-6">
              <div className="grid gap-6 lg:grid-cols-2">
                <Card>
                  <CardHeader className="pb-4">
                    <CardTitle className="flex items-center text-lg">
                      <Bell className="mr-2 h-5 w-5" />
                      Notifications
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-sm text-muted-foreground">
                      Configure notification preferences for important events.
                    </p>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Low stock alerts</span>
                        <Button
                          variant={notifications.lowStock ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => toggleNotification('lowStock')}
                        >
                          {notifications.lowStock ? 'Enabled' : 'Disabled'}
                        </Button>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">New order notifications</span>
                        <Button
                          variant={notifications.newOrders ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => toggleNotification('newOrders')}
                        >
                          {notifications.newOrders ? 'Enabled' : 'Disabled'}
                        </Button>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Due payment reminders</span>
                        <Button
                          variant={notifications.duePayments ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => toggleNotification('duePayments')}
                        >
                          {notifications.duePayments ? 'Enabled' : 'Disabled'}
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-4">
                    <CardTitle className="flex items-center text-lg">
                      <Settings className="mr-2 h-5 w-5" />
                      System Configuration
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-sm text-muted-foreground">
                      Configure system-wide settings and preferences.
                    </p>
                    <div className="grid gap-4 md:grid-cols-1">
                      <div className="space-y-2">
                        <Label className="text-sm font-medium">Currency</Label>
                        <EnhancedDropdown
                          value={systemSettings.currency}
                          onChange={(value) => updateSettings({ currency: value })}
                          placeholder="Select currency"
                          options={[
                            { value: 'BDT', label: 'Bangladeshi Taka (BDT)', description: '৳ - Primary currency for Bangladesh' },
                            { value: 'USD', label: 'US Dollar (USD)', description: '$ - United States Dollar' },
                            { value: 'EUR', label: 'Euro (EUR)', description: '€ - European Union currency' },
                            { value: 'GBP', label: 'British Pound (GBP)', description: '£ - United Kingdom currency' },
                            { value: 'INR', label: 'Indian Rupee (INR)', description: '₹ - Indian currency' },
                          ]}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label className="text-sm font-medium">Time Zone</Label>
                        <EnhancedDropdown
                          value={systemSettings.timezone}
                          onChange={(value) => updateSettings({ timezone: value })}
                          placeholder="Select time zone"
                          options={[
                            { value: 'Asia/Dhaka', label: 'Asia/Dhaka (GMT+6)', description: 'Bangladesh Standard Time' },
                            { value: 'Asia/Kolkata', label: 'Asia/Kolkata (GMT+5:30)', description: 'India Standard Time' },
                            { value: 'UTC', label: 'UTC (GMT+0)', description: 'Coordinated Universal Time' },
                            { value: 'America/New_York', label: 'America/New_York (GMT-5)', description: 'Eastern Standard Time' },
                            { value: 'Europe/London', label: 'Europe/London (GMT+0)', description: 'Greenwich Mean Time' },
                            { value: 'Australia/Sydney', label: 'Australia/Sydney (GMT+10)', description: 'Australian Eastern Time' },
                          ]}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label className="text-sm font-medium">Language</Label>
                        <EnhancedDropdown
                          value={systemSettings.language}
                          onChange={(value) => updateSettings({ language: value })}
                          placeholder="Select language"
                          options={[
                            { value: 'en', label: 'English', description: 'Default application language' },
                            { value: 'bn', label: 'বাংলা (Bangla)', description: 'Native language of Bangladesh' },
                            { value: 'hi', label: 'हिंदी (Hindi)', description: 'Official language of India' },
                            { value: 'ur', label: 'اردو (Urdu)', description: 'Official language of Pakistan' },
                          ]}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Product Management Section */}
              <div className="grid gap-6 lg:grid-cols-2">
                <Card>
                  <CardHeader className="pb-4">
                    <CardTitle className="flex items-center text-lg">
                      <Tag className="mr-2 h-5 w-5" />
                      Product Categories
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4 pt-0">
                    <p className="text-sm text-muted-foreground">
                      Manage product categories for inventory organization.
                    </p>

                    {/* Categories Display */}
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {categories.map((category) => (
                        <div
                          key={category}
                          className="flex items-center justify-between p-2 border rounded-md bg-gray-50/50"
                        >
                          <span className="font-medium text-sm">{category}</span>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 w-6 p-0 text-gray-400 hover:text-red-600"
                            onClick={() => removeCategory(category)}
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      ))}

                      {categories.length === 0 && (
                        <p className="text-sm text-muted-foreground italic text-center py-4">No categories configured</p>
                      )}
                    </div>

                    {/* Add Category Section */}
                    {isAddingCategory ? (
                      <div className="space-y-2">
                        <div className="flex gap-2">
                          <Input
                            value={newCategory}
                            onChange={(e) => setNewCategory(e.target.value)}
                            placeholder="Enter new category name"
                            className="flex-1"
                            onKeyPress={(e) => e.key === 'Enter' && addCategory()}
                            autoFocus
                          />
                          <Button size="sm" onClick={addCategory} disabled={!newCategory.trim()}>
                            Add
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setIsAddingCategory(false);
                              setNewCategory("");
                            }}
                          >
                            Cancel
                          </Button>
                        </div>
                        {newCategory.trim() && categories.includes(newCategory.trim()) && (
                          <p className="text-xs text-red-600">Category already exists</p>
                        )}
                      </div>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setIsAddingCategory(true)}
                        className="w-full"
                      >
                        <Plus className="mr-1 h-3 w-3" />
                        Add Category
                      </Button>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-4">
                    <CardTitle className="flex items-center text-lg">
                      <Shield className="mr-2 h-5 w-5" />
                      Warranty Options
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4 pt-0">
                    <p className="text-sm text-muted-foreground">
                      Manage warranty options for products.
                    </p>

                    {/* Warranty Options Display */}
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {warrantyOptions.map((option) => (
                        <div
                          key={option.id}
                          className="flex items-center justify-between p-2 border rounded-md bg-gray-50/50"
                        >
                          <div className="flex-1">
                            <div className="font-medium text-sm">{option.label}</div>
                            <div className="text-xs text-muted-foreground">{option.duration}</div>
                          </div>
                          {option.id !== 'no-warranty' && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-6 w-6 p-0 text-gray-400 hover:text-red-600"
                              onClick={() => removeWarranty(option.id)}
                            >
                              <X className="h-3 w-3" />
                            </Button>
                          )}
                        </div>
                      ))}

                      {warrantyOptions.length === 0 && (
                        <p className="text-sm text-muted-foreground italic text-center py-4">No warranty options configured</p>
                      )}
                    </div>

                    {/* Add Warranty Section */}
                    {isAddingWarranty ? (
                      <div className="space-y-3">
                        <div className="grid gap-2 sm:grid-cols-2">
                          <div>
                            <Label className="text-xs font-medium">Warranty Label</Label>
                            <Input
                              value={newWarranty.label}
                              onChange={(e) => setNewWarranty({...newWarranty, label: e.target.value})}
                              placeholder="e.g., 1 Year Warranty"
                              className="mt-1"
                              autoFocus
                            />
                          </div>
                          <div>
                            <Label className="text-xs font-medium">Duration</Label>
                            <Input
                              value={newWarranty.duration}
                              onChange={(e) => setNewWarranty({...newWarranty, duration: e.target.value})}
                              placeholder="e.g., 1 year manufacturer warranty"
                              className="mt-1"
                            />
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={addWarranty}
                            disabled={!newWarranty.label.trim() || !newWarranty.duration.trim()}
                          >
                            Add Warranty
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setIsAddingWarranty(false);
                              setNewWarranty({ label: "", duration: "" });
                            }}
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setIsAddingWarranty(true)}
                        className="w-full"
                      >
                        <Plus className="mr-1 h-3 w-3" />
                        Add Warranty Option
                      </Button>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Data Export Section */}
              <Card>
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center text-lg">
                    <Download className="mr-2 h-5 w-5" />
                    Data Export
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    Export your business data for backup or analysis purposes.
                  </p>
                  <div className="grid grid-cols-2 gap-3">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleExport('customers')}
                      disabled={isExporting === 'customers'}
                      className="justify-start"
                    >
                      {isExporting === 'customers' ? 'Exporting...' : 'Export Customers'}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleExport('orders')}
                      disabled={isExporting === 'orders'}
                      className="justify-start"
                    >
                      {isExporting === 'orders' ? 'Exporting...' : 'Export Orders'}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleExport('products')}
                      disabled={isExporting === 'products'}
                      className="justify-start"
                    >
                      {isExporting === 'products' ? 'Exporting...' : 'Export Products'}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleExport('all')}
                      disabled={isExporting === 'all'}
                      className="justify-start"
                    >
                      {isExporting === 'all' ? 'Exporting...' : 'Export All Data'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </PageWrapper>
  );
}
