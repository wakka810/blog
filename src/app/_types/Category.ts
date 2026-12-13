export type Category = {
  id: string;
  name: string;
};

export type CategoryWithCount = Category & {
  postCount: number;
  createdAt: string;
  updatedAt: string;
};
