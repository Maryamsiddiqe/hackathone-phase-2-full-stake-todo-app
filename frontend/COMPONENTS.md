# Component Documentation

## Table of Contents
1. [Layout Component](#layout-component)
2. [Task Components](#task-components)
3. [UI Components](#ui-components)
4. [Form Components](#form-components)
5. [Utility Components](#utility-components)

## Layout Component

### Layout
The main layout component provides the application structure.

#### Props
- `children` (ReactNode): The content to be rendered within the layout

#### Features
- Responsive sidebar navigation
- Mobile-friendly drawer menu
- Authentication-aware user controls
- Accessibility features

#### Usage
```jsx
<Layout>
  <YourPageContent />
</Layout>
```

## Task Components

### TaskItem
Displays an individual task with status indicators and actions.

#### Props
- `task` (Task): The task object to display
- `onToggle` (Function): Callback for toggling completion
- `onEdit` (Function): Callback for editing the task
- `onDelete` (Function): Callback for deleting the task

#### Features
- Shows completion status with visual indicators
- Responsive design
- Keyboard navigable
- Accessible labels

### TaskForm
Handles task creation and editing with validation.

#### Props
- `task` (Task, optional): Task to edit, if editing
- `onSubmit` (Function): Callback for form submission
- `onCancel` (Function): Callback for canceling

#### Features
- Form validation
- Loading states
- Error handling
- Responsive layout

## UI Components

### Notification
Provides toast-style notifications for user feedback.

#### Props
- `message` (string): The message to display
- `type` (string): Type of notification ('success', 'error', 'info', 'warning')
- `isVisible` (boolean): Whether the notification is visible

#### Features
- Auto-dismiss
- Different styling for different types
- Smooth animations
- Accessibility support

### Button
Accessible button component with various styles.

#### Props
- `variant` (string): Style variant ('primary', 'secondary', 'danger', etc.)
- `size` (string): Size variant ('sm', 'md', 'lg')
- `disabled` (boolean): Whether the button is disabled
- `loading` (boolean): Whether the button is in loading state
- `children` (ReactNode): Button content

#### Features
- Loading states
- Disabled states
- Accessible focus states
- Keyboard support

### Input
Accessible input field component.

#### Props
- `label` (string): Label text
- `id` (string): Field ID
- `type` (string): Input type
- `value` (string): Current value
- `onChange` (Function): Change handler
- `error` (string): Error message

#### Features
- Proper labeling
- Error states
- Accessibility attributes
- Responsive sizing

### Textarea
Accessible textarea component.

#### Props
- `label` (string): Label text
- `id` (string): Field ID
- `value` (string): Current value
- `onChange` (Function): Change handler
- `rows` (number): Number of rows
- `error` (string): Error message

#### Features
- Proper labeling
- Error states
- Accessibility attributes
- Responsive sizing

## Form Components

### LoginForm
Handles user login with validation.

#### Props
- `onLogin` (Function): Login callback
- `loading` (boolean): Loading state

#### Features
- Email validation
- Password requirements
- Error handling
- Loading states

### SignupForm
Handles user registration with validation.

#### Props
- `onSignup` (Function): Signup callback
- `loading` (boolean): Loading state

#### Features
- Name validation
- Email validation
- Password strength requirements
- Confirmation validation
- Error handling

## Utility Components

### Header
Application header with navigation and user controls.

#### Features
- Responsive design
- User avatar
- Logout button
- Mobile menu toggle

### Footer
Application footer with additional information.

#### Features
- Responsive design
- Copyright information
- Links to additional resources