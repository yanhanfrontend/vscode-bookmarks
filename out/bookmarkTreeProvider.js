"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.BookmarkTreeProvider = void 0;
const vscode = __importStar(require("vscode"));
const path = __importStar(require("path"));
class BookmarkTreeProvider {
    constructor(globalState) {
        this._onDidChangeTreeData = new vscode.EventEmitter();
        this.onDidChangeTreeData = this._onDidChangeTreeData.event;
        this.bookmarks = [];
        this.rootPath = '';
        this.globalState = globalState;
        this.loadBookmarks();
        this.updateRootPath();
    }
    loadBookmarks() {
        const stored = this.globalState.get('bookmarks.paths', []);
        this.bookmarks = stored;
    }
    async saveBookmarks() {
        await this.globalState.update('bookmarks.paths', this.bookmarks);
    }
    updateRootPath() {
        if (vscode.workspace.workspaceFolders && vscode.workspace.workspaceFolders.length > 0) {
            this.rootPath = vscode.workspace.workspaceFolders[0].uri.fsPath;
        }
    }
    refresh() {
        this.loadBookmarks();
        this.updateRootPath();
        this._onDidChangeTreeData.fire();
    }
    getTreeItem(element) {
        const treeItem = new vscode.TreeItem(element.name, element.type === 'folder' ? vscode.TreeItemCollapsibleState.Collapsed : vscode.TreeItemCollapsibleState.None);
        if (element.type === 'file') {
            treeItem.command = {
                command: 'bookmarks.openFile',
                title: 'Open File',
                arguments: [element.path]
            };
            treeItem.contextValue = 'file';
            treeItem.iconPath = vscode.ThemeIcon.File;
        }
        else {
            treeItem.iconPath = vscode.ThemeIcon.Folder;
        }
        return treeItem;
    }
    getChildren(element) {
        if (!this.bookmarks || this.bookmarks.length === 0) {
            return Promise.resolve([]);
        }
        if (!element) {
            return Promise.resolve(this.buildTree());
        }
        return Promise.resolve(element.children || []);
    }
    buildTree() {
        const tree = [];
        const pathMap = new Map();
        this.bookmarks.forEach(bookmarkPath => {
            const relativePath = this.getRelativePath(bookmarkPath);
            const parts = relativePath.split(/[\\/]/).filter(p => p);
            let currentPath = '';
            let parent;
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
                        parent.children.push(node);
                    }
                    else {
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
    sortTree(nodes) {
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
    getRelativePath(fullPath) {
        if (this.rootPath && fullPath.startsWith(this.rootPath)) {
            return fullPath.substring(this.rootPath.length).replace(/^[\\/]/, '');
        }
        return fullPath;
    }
    getBookmarks() {
        return [...this.bookmarks];
    }
    async addBookmark(filePath) {
        if (!this.bookmarks.includes(filePath)) {
            this.bookmarks.push(filePath);
            await this.saveBookmarks();
            this.refresh();
        }
    }
    async addBookmarks(filePaths) {
        const newPaths = filePaths.filter(p => !this.bookmarks.includes(p));
        this.bookmarks.push(...newPaths);
        await this.saveBookmarks();
        this.refresh();
    }
    async removeBookmark(filePath) {
        const index = this.bookmarks.indexOf(filePath);
        if (index > -1) {
            this.bookmarks.splice(index, 1);
            await this.saveBookmarks();
            this.refresh();
        }
    }
    async removeFolderBookmarks(folderPath) {
        const prefix = folderPath.endsWith(path.sep) ? folderPath : folderPath + path.sep;
        this.bookmarks = this.bookmarks.filter(p => !p.startsWith(prefix));
        await this.saveBookmarks();
        this.refresh();
    }
    async removeAllBookmarks() {
        this.bookmarks = [];
        await this.saveBookmarks();
        this.refresh();
    }
}
exports.BookmarkTreeProvider = BookmarkTreeProvider;
//# sourceMappingURL=bookmarkTreeProvider.js.map