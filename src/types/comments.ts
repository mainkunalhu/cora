export interface CommentsType {
  id: string;
  userId: string;
  userName: string;
  postId: string;
  content: string;
  upVotesCounts: number;
  upVotesCandidates: string[];
  isReply: boolean;
  parentId?: string;
  createdAt: any;
}
