# Bookmarks Extension

A VS Code extension that allows you to bookmark files with full directory structure.

## Features

### 1. File Bookmarking
- Add any file to bookmarks via right-click context menu
- Remove files from bookmarks via right-click context menu
- Open bookmarked files directly from the sidebar view

### 2. Directory Bookmarking
- Add entire directories to bookmarks (recursively includes all files)
- Remove all bookmarks under a specific directory
- Directory structure is preserved in the bookmarks view

### 3. Tree View
- Bookmarks are displayed in a hierarchical tree structure in the Explorer sidebar
- Folders and files are sorted alphabetically
- Folders are collapsed by default for better organization

### 4. Persistence
- Bookmarks are saved globally and persist across VS Code sessions
- Works across multiple workspaces

### 5. Context Menu Integration
- Right-click in Explorer to add/remove bookmarks
- Right-click in editor to add/remove bookmarks
- Right-click in bookmarks view to remove items

## Installation

### Method 1: Install from VS Code Marketplace

1. Open VS Code
2. Press `Ctrl+Shift+X` to open the Extensions view
3. Search for "Bookmarks"
4. Click "Install"

### Method 2: Install from VSIX

1. Download the VSIX file from the releases page
2. Open VS Code
3. Press `Ctrl+Shift+X` to open the Extensions view
4. Click the `...` menu in the top-right corner
5. Select "Install from VSIX..."
6. Select the downloaded VSIX file

### Method 3: Development Mode

1. Clone or download this repository
2. Open the project in VS Code
3. Run `npm install` to install dependencies
4. Run `npm run compile` to build the extension
5. Press `F5` to launch the Extension Development Host

## Usage

### Adding Bookmarks

- **Single File**: Right-click a file in Explorer → Select "Add to Bookmarks"
- **Directory**: Right-click a folder in Explorer → Select "Add to Bookmarks" (adds all files recursively)
- **Active Editor**: Right-click in the editor → Select "Add to Bookmarks"

### Removing Bookmarks

- **Single File**: Right-click a bookmarked file in the Bookmarks view → Select "Remove from Bookmarks"
- **Directory**: Right-click a folder in the Bookmarks view → Select "Remove from Bookmarks" (removes all files under that directory)
- **Active Editor**: Right-click in the editor → Select "Remove from Bookmarks"
- **All Bookmarks**: Use the command palette (`Ctrl+Shift+P`) → Search for "Remove All Bookmarks"

### Opening Bookmarks

- Click any bookmarked file in the Bookmarks view to open it in the editor

### Commands

| Command | Description |
|---------|-------------|
| `bookmarks.add` | Add selected file or directory to bookmarks |
| `bookmarks.remove` | Remove selected file or directory from bookmarks |
| `bookmarks.removeAll` | Remove all bookmarks |
| `bookmarks.openFile` | Open a bookmarked file |

## Extension Settings

This extension doesn't require any configuration. All bookmarks are managed through the UI.

## Project Structure

```
vscode-bookmarks/
├── src/
│   ├── extension.ts        # Main extension entry point
│   ├── bookmarkTreeProvider.ts  # Tree view provider
│   └── types.ts            # TypeScript type definitions
├── out/                    # Compiled JavaScript (generated)
├── package.json            # Extension configuration
├── tsconfig.json           # TypeScript configuration
└── README.md               # This file
```

## License

MIT

## Contributing

Feel free to submit issues and pull requests!
