export interface CommunityPost {
  id: string;
  communityId: string;
  userId: string;
  authorName: string;
  title: string;
  description: string;
  upVotes: number;
  commentsCounts: number;
  createdAt: any;
}
