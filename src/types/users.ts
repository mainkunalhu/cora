export interface UserType {
  id: string;
  name: string;
  email: string;
  profileImg: string;
  communityPosts: string[];
  communitys: string[];
  createdCommunity: string[];
  following: string[];
  points: number;
  followingCounts: number;
  followersCounts: number;
}
