import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';
import { BookmarkTreeProvider } from './bookmarkTreeProvider';

let bookmarkTreeProvider: BookmarkTreeProvider;

export function activate(context: vscode.ExtensionContext) {
  bookmarkTreeProvider = new BookmarkTreeProvider(context.globalState);
  
  vscode.window.registerTreeDataProvider('bookmarks', bookmarkTreeProvider);

  const addBookmark = vscode.commands.registerCommand('bookmarks.add', async (uri?: vscode.Uri) => {
    if (!uri) {
      const activeEditor = vscode.window.activeTextEditor;
      if (activeEditor && activeEditor.document.uri) {
        uri = activeEditor.document.uri;
      }
    }

    if (!uri) {
      vscode.window.showErrorMessage('No file or folder selected');
      return;
    }

    const targetPath = uri.fsPath;
    
    try {
      const stats = fs.statSync(targetPath);
      
      if (stats.isDirectory()) {
        const files = await getAllFiles(targetPath);
        if (files.length > 0) {
          await bookmarkTreeProvider.addBookmarks(files);
          vscode.window.showInformationMessage(`Added ${files.length} files from folder: ${targetPath}`);
        } else {
          vscode.window.showInformationMessage('No files found in the selected folder');
        }
      } else {
        await bookmarkTreeProvider.addBookmark(targetPath);
        vscode.window.showInformationMessage(`Added to bookmarks: ${path.basename(targetPath)}`);
      }
    } catch (err) {
      vscode.window.showErrorMessage('Failed to add bookmark');
    }
  });

  const removeBookmark = vscode.commands.registerCommand('bookmarks.remove', async (nodeOrUri: any) => {
    let filePath: string | undefined;

    if (nodeOrUri && typeof nodeOrUri.path === 'string') {
      if (nodeOrUri.type === 'file') {
        filePath = nodeOrUri.path;
      } else if (nodeOrUri.type === 'folder') {
        await bookmarkTreeProvider.removeFolderBookmarks(nodeOrUri.path);
        vscode.window.showInformationMessage(`Removed all bookmarks from folder`);
        return;
      }
    } else if (nodeOrUri instanceof vscode.Uri) {
      filePath = nodeOrUri.fsPath;
    } else {
      const activeEditor = vscode.window.activeTextEditor;
      if (activeEditor && activeEditor.document.uri) {
        filePath = activeEditor.document.uri.fsPath;
      }
    }

    if (!filePath) {
      vscode.window.showErrorMessage('No file selected');
      return;
    }

    await bookmarkTreeProvider.removeBookmark(filePath);
    vscode.window.showInformationMessage(`Removed from bookmarks: ${path.basename(filePath)}`);
  });

  const removeAllBookmarks = vscode.commands.registerCommand('bookmarks.removeAll', async () => {
    const confirm = await vscode.window.showWarningMessage(
      'Are you sure you want to remove all bookmarks?',
      { modal: true },
      'Yes',
      'No'
    );

    if (confirm === 'Yes') {
      await bookmarkTreeProvider.removeAllBookmarks();
      vscode.window.showInformationMessage('All bookmarks removed');
    }
  });

  const openFile = vscode.commands.registerCommand('bookmarks.openFile', async (filePath: string) => {
    const uri = vscode.Uri.file(filePath);
    const document = await vscode.workspace.openTextDocument(uri);
    await vscode.window.showTextDocument(document);
  });

  const workspaceChangeListener = vscode.workspace.onDidChangeWorkspaceFolders(() => {
    bookmarkTreeProvider.refresh();
  });

  context.subscriptions.push(addBookmark, removeBookmark, removeAllBookmarks, openFile, workspaceChangeListener);
}

async function getAllFiles(dirPath: string): Promise<string[]> {
  const results: string[] = [];
  
  async function walk(currentPath: string): Promise<void> {
    const entries = fs.readdirSync(currentPath, { withFileTypes: true });
    
    for (const entry of entries) {
      const fullPath = path.join(currentPath, entry.name);
      
      if (entry.isDirectory()) {
        await walk(fullPath);
      } else if (entry.isFile()) {
        results.push(fullPath);
      }
    }
  }
  
  await walk(dirPath);
  return results;
}

export function deactivate() {}
