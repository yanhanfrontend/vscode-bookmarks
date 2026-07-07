export interface BookmarkTreeNode {
  id: string;
  name: string;
  path: string;
  type: 'folder' | 'file';
  children?: BookmarkTreeNode[];
}

export interface BookmarkItem {
  path: string;
  name: string;
}
