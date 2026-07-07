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
exports.activate = activate;
exports.deactivate = deactivate;
const vscode = __importStar(require("vscode"));
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const bookmarkTreeProvider_1 = require("./bookmarkTreeProvider");
let bookmarkTreeProvider;
function activate(context) {
    bookmarkTreeProvider = new bookmarkTreeProvider_1.BookmarkTreeProvider(context.globalState);
    vscode.window.registerTreeDataProvider('bookmarks', bookmarkTreeProvider);
    const addBookmark = vscode.commands.registerCommand('bookmarks.add', async (uri) => {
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
                }
                else {
                    vscode.window.showInformationMessage('No files found in the selected folder');
                }
            }
            else {
                await bookmarkTreeProvider.addBookmark(targetPath);
                vscode.window.showInformationMessage(`Added to bookmarks: ${path.basename(targetPath)}`);
            }
        }
        catch (err) {
            vscode.window.showErrorMessage('Failed to add bookmark');
        }
    });
    const removeBookmark = vscode.commands.registerCommand('bookmarks.remove', async (nodeOrUri) => {
        let filePath;
        if (nodeOrUri && typeof nodeOrUri.path === 'string') {
            if (nodeOrUri.type === 'file') {
                filePath = nodeOrUri.path;
            }
            else if (nodeOrUri.type === 'folder') {
                await bookmarkTreeProvider.removeFolderBookmarks(nodeOrUri.path);
                vscode.window.showInformationMessage(`Removed all bookmarks from folder`);
                return;
            }
        }
        else if (nodeOrUri instanceof vscode.Uri) {
            filePath = nodeOrUri.fsPath;
        }
        else {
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
        const confirm = await vscode.window.showWarningMessage('Are you sure you want to remove all bookmarks?', { modal: true }, 'Yes', 'No');
        if (confirm === 'Yes') {
            await bookmarkTreeProvider.removeAllBookmarks();
            vscode.window.showInformationMessage('All bookmarks removed');
        }
    });
    const openFile = vscode.commands.registerCommand('bookmarks.openFile', async (filePath) => {
        const uri = vscode.Uri.file(filePath);
        const document = await vscode.workspace.openTextDocument(uri);
        await vscode.window.showTextDocument(document);
    });
    const workspaceChangeListener = vscode.workspace.onDidChangeWorkspaceFolders(() => {
        bookmarkTreeProvider.refresh();
    });
    context.subscriptions.push(addBookmark, removeBookmark, removeAllBookmarks, openFile, workspaceChangeListener);
}
async function getAllFiles(dirPath) {
    const results = [];
    async function walk(currentPath) {
        const entries = fs.readdirSync(currentPath, { withFileTypes: true });
        for (const entry of entries) {
            const fullPath = path.join(currentPath, entry.name);
            if (entry.isDirectory()) {
                await walk(fullPath);
            }
            else if (entry.isFile()) {
                results.push(fullPath);
            }
        }
    }
    await walk(dirPath);
    return results;
}
function deactivate() { }
//# sourceMappingURL=extension.js.map