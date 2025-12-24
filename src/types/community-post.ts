import { FirebaseFirestoreTypes } from '@react-native-firebase/firestore';

export interface CommunityPostType {
  id: string;
  communityId: string;
  userId: string;
  authorName: string;
  title: string;
  description: string;
  upVotes: number;
  upVotesCandidates: string[]; // ids array
  commentsCounts: number;
  createdAt:
    | FirebaseFirestoreTypes.FieldValue
    | FirebaseFirestoreTypes.Timestamp;
}
