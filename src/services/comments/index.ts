import firestore, {
  FirebaseFirestoreTypes,
} from '@react-native-firebase/firestore';
import { CommentsType } from '../../types/comments';

const commentsColl = firestore().collection('comments');
const postsColl = firestore().collection('posts');

/**
 * --- CREATE COMMENT ---
 */
export async function CreateComment(
  comment: Omit<
    CommentsType,
    'id' | 'createdAt' | 'upVotesCounts' | 'upVotesCandidates'
  >,
) {
  const commentRef = commentsColl.doc();
  const postRef = postsColl.doc(comment.postId);

  await firestore().runTransaction(async transaction => {
    transaction.set(commentRef, {
      ...comment,
      id: commentRef.id,
      upVotesCounts: 0,
      upVotesCandidates: [],
      createdAt: firestore.FieldValue.serverTimestamp(),
    });

    transaction.update(postRef, {
      commentsCounts: firestore.FieldValue.increment(1),
    });
  });

  return commentRef.id;
}

/**
 * --- GET COMMENT INFO ---
 */
export async function getCommentInfo(commentId: string) {
  const snap = await commentsColl.doc(commentId).get();
  return snap.exists() ? (snap.data() as CommentsType) : null;
}

/**
 * --- UPDATE COMMENT ---
 */
export async function UpdateComment(commentId: string, content: string) {
  await commentsColl.doc(commentId).update({ content });
  return { success: true };
}

/**
 * --- DELETE COMMENT ---
 */
export async function DeleteComment(commentId: string, postId: string) {
  const commentRef = commentsColl.doc(commentId);
  const postRef = postsColl.doc(postId);

  await firestore().runTransaction(async transaction => {
    transaction.delete(commentRef);
    transaction.update(postRef, {
      commentsCounts: firestore.FieldValue.increment(-1),
    });
  });
  return { success: true };
}

/**
 * --- GET COMMENTS BY POST (PAGINATED) ---
 */
export async function getCommentsByPost(
  postId: string,
  limitCount: number = 20,
  lastDoc: FirebaseFirestoreTypes.QueryDocumentSnapshot | null = null,
) {
  let query = commentsColl
    .where('postId', '==', postId)
    .where('isReply', '==', false)
    .orderBy('createdAt', 'desc')
    .limit(limitCount);

  if (lastDoc) query = query.startAfter(lastDoc);

  const snapshot = await query.get();
  return {
    data: snapshot.docs.map(doc => doc.data() as CommentsType),
    lastVisible: snapshot.docs[snapshot.docs.length - 1] || null,
  };
}

/**
 * --- UPVOTE COMMENT ---
 */
export async function UpVoteComment(commentId: string, userId: string) {
  await commentsColl.doc(commentId).update({
    upVotesCounts: firestore.FieldValue.increment(1),
    upVotesCandidates: firestore.FieldValue.arrayUnion(userId),
  });
  return { success: true };
}

/**
 * --- DOWNVOTE COMMENT ---
 */
export async function DownVoteComment(commentId: string, userId: string) {
  await commentsColl.doc(commentId).update({
    upVotesCounts: firestore.FieldValue.increment(-1),
    upVotesCandidates: firestore.FieldValue.arrayRemove(userId),
  });
  return { success: true };
}
