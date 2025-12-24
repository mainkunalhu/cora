import firestore, {
  FirebaseFirestoreTypes,
} from '@react-native-firebase/firestore';
import { CommunityPostType } from '../../types/community-post';

const postsColl = firestore().collection('posts');

/**
 * --- CREATE COMMUNITY POST ---
 */
export async function CreateCommunityPost(
  post: Omit<CommunityPostType, 'id' | 'createdAt' | 'upVotesCandidates'>,
) {
  const postRef = postsColl.doc();

  await postRef.set({
    ...post,
    id: postRef.id,
    upVotesCandidates: [],
    createdAt: firestore.FieldValue.serverTimestamp(),
  });

  return postRef.id;
}

/**
 * --- GET COMMUNITY POST INFO (SINGLE) ---
 */
export async function getCommunityPostInfo(postId: string) {
  const postSnap = await postsColl.doc(postId).get();
  if (postSnap.exists()) {
    return postSnap.data() as CommunityPostType;
  }
  return null;
}

/**
 * --- UPDATE COMMUNITY POST ---
 */
export async function UpdateCommunityPost(
  postId: string,
  data: Partial<Omit<CommunityPostType, 'id' | 'communityId'>>,
) {
  await postsColl.doc(postId).update(data);
  return { success: true };
}

/**
 * --- DELETE COMMUNITY POST ---
 */
export async function DeleteCommunityPost(postId: string) {
  await postsColl.doc(postId).delete();
  return { success: true };
}

/**
 * --- GET POSTS FOR SPECIFIC COMMUNITY (PAGINATION) ---
 * Used when a user clicks into a specific community
 */
export async function getPostsByCommunity(
  communityId: string,
  limitCount: number = 10,
  lastDoc: FirebaseFirestoreTypes.QueryDocumentSnapshot | null = null,
) {
  try {
    let query = postsColl
      .where('communityId', '==', communityId)
      .orderBy('createdAt', 'desc')
      .limit(limitCount);

    if (lastDoc) {
      query = query.startAfter(lastDoc);
    }

    const querySnapshot = await query.get();

    return {
      data: querySnapshot.docs.map(doc => doc.data() as CommunityPostType),
      lastVisible: querySnapshot.docs[querySnapshot.docs.length - 1] || null,
    };
  } catch (err) {
    console.log(err);
  }
}

/**
 * --- GET POSTS FOR HOME SECTION (PAGINATION) ---
 * Used for the main home feed showing posts from all communities
 */
export async function getHomeFeedPosts(
  limitCount: number = 10,
  lastDoc: FirebaseFirestoreTypes.QueryDocumentSnapshot | null = null,
) {
  let query = postsColl.orderBy('createdAt', 'desc').limit(limitCount);

  if (lastDoc) {
    query = query.startAfter(lastDoc);
  }

  const querySnapshot = await query.get();

  return {
    data: querySnapshot.docs.map(doc => doc.data() as CommunityPostType),
    lastVisible: querySnapshot.docs[querySnapshot.docs.length - 1] || null,
  };
}

/**
 * --- UPVOTE COMMUNITY POST ---
 * Adds userId to candidates and increments the count
 */
export async function UpVoteCommunityPost(postId: string, userId: string) {
  try {
    await postsColl.doc(postId).update({
      upVotes: firestore.FieldValue.increment(1),
      upVotesCandidates: firestore.FieldValue.arrayUnion(userId),
    });
    return { success: true };
  } catch (error) {
    console.error('UpVote Error:', error);
    return { success: false };
  }
}

/**
 * --- DOWNVOTE / UNVOTE COMMUNITY POST ---
 * Removes userId from candidates and decrements the count
 */
export async function DownVoteCommunityPost(postId: string, userId: string) {
  try {
    await postsColl.doc(postId).update({
      upVotes: firestore.FieldValue.increment(-1),
      upVotesCandidates: firestore.FieldValue.arrayRemove(userId),
    });
    return { success: true };
  } catch (error) {
    console.error('DownVote Error:', error);
    return { success: false };
  }
}

/**
 * --- GET POSTS BY USER ID (PAGINATION) ---
 * Used to show all posts created by a specific user (e.g., in their Profile)
 */
export async function getPostsByUserId(
  userId: string,
  limitCount: number = 10,
  lastDoc: FirebaseFirestoreTypes.QueryDocumentSnapshot | null = null,
) {
  let query = postsColl
    .where('userId', '==', userId)
    .orderBy('createdAt', 'desc')
    .limit(limitCount);

  if (lastDoc) {
    query = query.startAfter(lastDoc);
  }

  const querySnapshot = await query.get();

  return {
    data: querySnapshot.docs.map(doc => doc.data() as CommunityPostType),
    lastVisible: querySnapshot.docs[querySnapshot.docs.length - 1] || null,
  };
}
