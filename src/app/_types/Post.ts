import type { Category } from "./Category";

export type PostSummary = {
  id: string;
  title: string;
  excerpt: string;
  coverImageURL: string;
  createdAt: string;
  updatedAt: string;
  categories: Category[];
};

export type PostLink = {
  id: string;
  title: string;
};

export type PostDetail = Omit<PostSummary, "excerpt"> & {
  content: string;
  newer: PostLink | null;
  older: PostLink | null;
};
