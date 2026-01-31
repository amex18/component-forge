import type { Meta, StoryObj } from '@storybook/react';
import { QuickSearch } from './QuickSearch';

// Sample data for stories
const sampleItems = [
  { id: '1', label: 'Dashboard', description: 'View your main dashboard' },
  { id: '2', label: 'Analytics', description: 'Check analytics and metrics' },
  { id: '3', label: 'Settings', description: 'Configure application settings' },
  { id: '4', label: 'Profile', description: 'Manage your profile' },
  { id: '5', label: 'Reports', description: 'Generate and view reports' },
  { id: '6', label: 'Users', description: 'Manage user accounts' },
  { id: '7', label: 'Data Export', description: 'Export your data' },
  { id: '8', label: 'Documentation', description: 'Read the docs' },
];

const meta = {
  title: 'Components/QuickSearch',
  component: QuickSearch,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: 'A responsive search component that adapts to sidebar width. Shows a compact trigger in minimized mode and full input when expanded.',
      },
    },
  },
  tags: ['autodocs'],
  argTypes: {
    placeholder: {
      control: 'text',
      description: 'Placeholder text for the search input',
    },
    items: {
      control: 'object',
      description: 'Array of searchable items with id, label, and optional description',
    },
    onItemSelect: {
      action: 'itemSelected',
      description: 'Callback fired when an item is selected, receives item id',
    },
  },
  args: {
    onItemSelect: (id: string) => console.log('Selected:', id),
    placeholder: 'Search...',
  },
  decorators: [
    (Story) => (
      <div style={{ 
        width: '300px', 
        padding: '20px',
        background: '#242424',
        borderRadius: '8px',
        minHeight: '200px'
      }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof QuickSearch>;

export default meta;
type Story = StoryObj<typeof meta>;

// Default story with sample items
export const Default: Story = {
  args: {
    items: sampleItems,
  },
};

// With expanded sidebar (wide mode)
export const ExpandedSidebar: Story = {
  args: {
    items: sampleItems,
  },
  parameters: {
    docs: {
      description: {
        story: 'QuickSearch in wide sidebar mode with full input visible.',
      },
    },
  },
  decorators: [
    (Story) => (
      <div style={{ 
        width: '250px', 
        padding: '20px',
        background: '#242424',
        borderRadius: '8px',
        minHeight: '200px'
      }}>
        <Story />
      </div>
    ),
  ],
};

// Minimized sidebar mode (narrow)
export const MinimizedSidebar: Story = {
  args: {
    items: sampleItems,
  },
  parameters: {
    docs: {
      description: {
        story: 'QuickSearch in minimized sidebar mode. Hover over the icon to reveal the search input.',
      },
    },
  },
  decorators: [
    (Story) => {
      // Simulate minimized sidebar by importing and setting the atom
      return (
        <div style={{ 
          width: '80px', 
          padding: '10px',
          background: '#242424',
          borderRadius: '8px',
          minHeight: '200px',
          position: 'relative'
        }}>
          <Story />
        </div>
      );
    },
  ],
};

// Empty results
export const EmptyResults: Story = {
  args: {
    items: [],
  },
  parameters: {
    docs: {
      description: {
        story: 'QuickSearch with no items to display.',
      },
    },
  },
};

// Few items
export const FewItems: Story = {
  args: {
    items: [
      { id: '1', label: 'Dashboard', description: 'View your main dashboard' },
      { id: '2', label: 'Settings', description: 'Configure application settings' },
    ],
  },
};

// Items without descriptions
export const WithoutDescriptions: Story = {
  args: {
    items: [
      { id: '1', label: 'Home' },
      { id: '2', label: 'About' },
      { id: '3', label: 'Contact' },
      { id: '4', label: 'Services' },
    ],
  },
  parameters: {
    docs: {
      description: {
        story: 'QuickSearch with items that have no descriptions.',
      },
    },
  },
};

// Custom placeholder
export const CustomPlaceholder: Story = {
  args: {
    items: sampleItems,
    placeholder: 'Find a page...',
  },
};

// Light theme
export const LightTheme: Story = {
  args: {
    items: sampleItems,
  },
  parameters: {
    backgrounds: { default: 'light' },
  },
  decorators: [
    (Story) => (
      <div style={{ 
        width: '300px', 
        padding: '20px',
        background: '#ffffff',
        borderRadius: '8px',
        minHeight: '200px'
      }}>
        <Story />
      </div>
    ),
  ],
};

// With many items (scrollable)
export const ManyItems: Story = {
  args: {
    items: [
      ...sampleItems,
      { id: '9', label: 'Notifications', description: 'View notifications' },
      { id: '10', label: 'Messages', description: 'Read messages' },
      { id: '11', label: 'Calendar', description: 'View calendar events' },
      { id: '12', label: 'Tasks', description: 'Manage tasks' },
      { id: '13', label: 'Projects', description: 'View projects' },
      { id: '14', label: 'Teams', description: 'Manage teams' },
      { id: '15', label: 'Integrations', description: 'Configure integrations' },
    ],
  },
  parameters: {
    docs: {
      description: {
        story: 'QuickSearch with many items that creates a scrollable dropdown.',
      },
    },
  },
};
