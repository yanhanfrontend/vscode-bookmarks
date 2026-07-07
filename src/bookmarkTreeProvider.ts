import * as vscode from 'vscode';
import * as path from 'path';
import { BookmarkTreeNode } from './types';

export class BookmarkTreeProvider implements vscode.TreeDataProvider<BookmarkTreeNode> {
  private _onDidChangeTreeData: vscode.EventEmitter<BookmarkTreeNode | undefined | null | void> = new vscode.EventEmitter<BookmarkTreeNode | undefined | null | void>();
  readonly onDidChangeTreeData: vscode.Event<BookmarkTreeNode | undefined | null | void> = this._onDidChangeTreeData.event;

  private bookmarks: string[] = [];
  private rootPath: string = '';
  private globalState: vscode.Memento;

  constructor(globalState: vscode.Memento) {
    this.globalState = globalState;
    this.loadBookmarks();
    this.updateRootPath();
  }

  private loadBookmarks(): void {
    const stored = this.globalState.get<string[]>('bookmarks.paths', []);
    this.bookmarks = stored;
  }

  async saveBookmarks(): Promise<void> {
    await this.globalState.update('bookmarks.paths', this.bookmarks);
  }

  private updateRootPath(): void {
    if (vscode.workspace.workspaceFolders && vscode.workspace.workspaceFolders.length > 0) {
      this.rootPath = vscode.workspace.workspaceFolders[0].uri.fsPath;
    }
  }

  refresh(): void {
    this.loadBookmarks();
    this.updateRootPath();
    this._onDidChangeTreeData.fire();
  }

  getTreeItem(element: BookmarkTreeNode): vscode.TreeItem {
    const treeItem = new vscode.TreeItem(
      element.name,
      element.type === 'folder' ? vscode.TreeItemCollapsibleState.Collapsed : vscode.TreeItemCollapsibleState.None
    );

    if (element.type === 'file') {
      treeItem.command = {
        command: 'bookmarks.openFile',
        title: 'Open File',
        arguments: [element.path]
      };
      treeItem.contextValue = 'file';
      treeItem.iconPath = vscode.ThemeIcon.File;
    } else {
      treeItem.iconPath = vscode.ThemeIcon.Folder;
    }

    return treeItem;
  }

  getChildren(element?: BookmarkTreeNode): Thenable<BookmarkTreeNode[]> {
    if (!this.bookmarks || this.bookmarks.length === 0) {
      return Promise.resolve([]);
    }

    if (!element) {
      return Promise.resolve(this.buildTree());
    }

    return Promise.resolve(element.children || []);
  }

  private buildTree(): BookmarkTreeNode[] {
    const tree: BookmarkTreeNode[] = [];
    const pathMap = new Map<string, BookmarkTreeNode>();

    this.bookmarks.forEach(bookmarkPath => {
      const relativePath = this.getRelativePath(bookmarkPath);
      const parts = relativePath.split(/[\\/]/).filter(p => p);
      
      let currentPath = '';
      let parent: BookmarkTreeNode | undefined;

      parts.forEach((part, index) => {
        currentPath = currentPath ? `${currentPath}/${part}` : part;
        const isFile = index === parts.length - 1;

        let node = pathMap.get(currentPath);
        if (!node) {
          const fullPath = isFile 
            ? bookmarkPath 
            : this.rootPath 
              ? path.join(this.rootPath, currentPath.replace(/\//g, path.sep))
              : currentPath;
          
          node = {
            id: currentPath,
            name: part,
            path: fullPath,
            type: isFile ? 'file' : 'folder',
            children: []
          };
          pathMap.set(currentPath, node);

          if (parent) {
            parent.children!.push(node);
          } else {
            tree.push(node);
          }
        }

        if (!isFile) {
          parent = node;
        }
      });
    });

    this.sortTree(tree);
    return tree;
  }

  private sortTree(nodes: BookmarkTreeNode[]): void {
    nodes.sort((a, b) => {
      if (a.type === b.type) {
        return a.name.localeCompare(b.name);
      }
      return a.type === 'folder' ? -1 : 1;
    });

    nodes.forEach(node => {
      if (node.children) {
        this.sortTree(node.children);
      }
    });
  }

  private getRelativePath(fullPath: string): string {
    if (this.rootPath && fullPath.startsWith(this.rootPath)) {
      return fullPath.substring(this.rootPath.length).replace(/^[\\/]/, '');
    }
    return fullPath;
  }

  getBookmarks(): string[] {
    return [...this.bookmarks];
  }

  async addBookmark(filePath: string): Promise<void> {
    if (!this.bookmarks.includes(filePath)) {
      this.bookmarks.push(filePath);
      await this.saveBookmarks();
      this.refresh();
    }
  }

  async addBookmarks(filePaths: string[]): Promise<void> {
    const newPaths = filePaths.filter(p => !this.bookmarks.includes(p));
    this.bookmarks.push(...newPaths);
    await this.saveBookmarks();
    this.refresh();
  }

  async removeBookmark(filePath: string): Promise<void> {
    const index = this.bookmarks.indexOf(filePath);
    if (index > -1) {
      this.bookmarks.splice(index, 1);
      await this.saveBookmarks();
      this.refresh();
    }
  }

  async removeFolderBookmarks(folderPath: string): Promise<void> {
    const prefix = folderPath.endsWith(path.sep) ? folderPath : folderPath + path.sep;
    this.bookmarks = this.bookmarks.filter(p => !p.startsWith(prefix));
    await this.saveBookmarks();
    this.refresh();
  }

  async removeAllBookmarks(): Promise<void> {
    this.bookmarks = [];
    await this.saveBookmarks();
    this.refresh();
  }
}
