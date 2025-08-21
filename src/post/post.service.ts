import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Post } from './schemas/post.schema';
import { Like } from './schemas/like.schema';
import { Comment } from './schemas/comment.schema';
import { Share } from './schemas/share.schema';
import { Save } from './schemas/save.schema';
import { CreatePostDto, LikeDto, CommentDto, ShareDto, SaveDto } from './dto/post.dto';
import mongoose, { Types } from 'mongoose';


@Injectable()
export class PostService {
  constructor(
    @InjectModel(Post.name) private postModel: Model<Post>,
    @InjectModel(Like.name) private likeModel: Model<Like>,
    @InjectModel(Comment.name) private commentModel: Model<Comment>,
    @InjectModel(Share.name) private shareModel: Model<Share>,
    @InjectModel(Save.name) private saveModel: Model<Save>,
  ) {}

  // ------------------ CREATE POST ------------------
  async createPost(dto: CreatePostDto): Promise<Post> {
    return this.postModel.create(dto);
  }

  // ------------------ LIKE ------------------
  async likePost(dto: LikeDto) {
    const exists = await this.likeModel.findOne({ postId: dto.postId, userId: dto.userId });
    if (exists) {
      return { message: 'Already liked', postId: dto.postId, userId: dto.userId };
    }
    await this.likeModel.create(dto);
    await this.postModel.findByIdAndUpdate(dto.postId, { $inc: { likeCount: 1 } });
    return { message: 'Post liked successfully', postId: dto.postId, userId: dto.userId };
  }

  async unlikePost(dto: LikeDto) {
    const deleted = await this.likeModel.deleteOne({ postId: dto.postId, userId: dto.userId });
    if (deleted.deletedCount > 0) {
      await this.postModel.findByIdAndUpdate(dto.postId, { $inc: { likeCount: -1 } });
    }
    return { message: 'Post unliked successfully', postId: dto.postId, userId: dto.userId };
  }

  // ------------------ COMMENT ------------------
  async commentPost(dto: CommentDto) {
    const comment = await this.commentModel.create({
      ...dto,
      parentCommentId: dto.parentCommentId || null,
    });

    await this.postModel.findByIdAndUpdate(dto.postId, { $inc: { commentCount: 1 } });
    return comment;
  }

  async deleteComment(postId: string, commentId: string, userId: string) {
  const comment = await this.commentModel.findById(commentId);
  if (!comment) throw new NotFoundException('Comment not found');

  if (String(comment.userId) !== String(userId)) {
    throw new ForbiddenException('You can delete only your own comments');
  }

  // recursive delete (delete all replies)
  const deletedCount = await this.deleteCommentWithReplies(commentId);

  await this.postModel.findByIdAndUpdate(postId, {
    $inc: { commentCount: -deletedCount },
  });

  return { message: 'Comment deleted successfully', deletedCount };
}

private async deleteCommentWithReplies(commentId: string): Promise<number> {
  const replies = await this.commentModel.find({ parentCommentId: commentId });

  let count = 1; // current comment
  for (const reply of replies as { _id: Types.ObjectId }[]) {
    count += await this.deleteCommentWithReplies(reply._id.toString());
  }

  await this.commentModel.deleteOne({ _id: commentId });
  return count;
}


  private buildCommentTree(comments, parentId: string | null = null) {
    return comments
      .filter((c) => String(c.parentCommentId) === String(parentId))
      .map((c) => ({
        ...c,
        replies: this.buildCommentTree(comments, c._id),
      }));
  }

  // ------------------ SHARE ------------------
  async sharePost(dto: ShareDto) {
    await this.postModel.findByIdAndUpdate(dto.postId, { $inc: { shareCount: 1 } });
    return this.shareModel.create(dto);
  }

  // ------------------ SAVE ------------------
  async savePost(dto: SaveDto) {
    const exists = await this.saveModel.findOne({ postId: dto.postId, userId: dto.userId });
    if (exists) {
      return { message: 'Already saved', postId: dto.postId, userId: dto.userId };
    }
    await this.saveModel.create({ ...dto, saveTime: new Date() });
    await this.postModel.findByIdAndUpdate(dto.postId, { $inc: { saveCount: 1 } });
    return { message: 'Post saved successfully', postId: dto.postId, userId: dto.userId };
  }

  async unsavePost(dto: SaveDto) {
    const deleted = await this.saveModel.deleteOne({ postId: dto.postId, userId: dto.userId });
    if (deleted.deletedCount > 0) {
      await this.postModel.findByIdAndUpdate(dto.postId, { $inc: { saveCount: -1 } });
    }
    return { message: 'Post unsaved successfully', postId: dto.postId, userId: dto.userId };
  }

  // ------------------ GET POST ------------------
 async getPostById(id: string) {
  const post = await this.postModel.findById(id).lean();
  if (!post) return null;

  const [likes, comments, shares, saves] = await Promise.all([
    this.likeModel.find({ postId: id }).lean(),
    this.commentModel.find({ postId: id }).lean(),
    this.shareModel.find({ postId: id }).lean(),
    this.saveModel.find({ postId: id }).lean(),
  ]);

  // ✅ Nest comments
  const nestedComments = this.buildCommentTree(comments);

  // ✅ Format shares
  const formattedShares = shares.map(s => ({
    shareBy: s.shareBy,
    shareTo: s.shareTo,
    shareTime: s.createdAt, // or s.shareTime if you stored separately
  }));

  return {
    ...post,
    likes,
    comments: nestedComments,
    shares: formattedShares,
    savedBy: saves,
    likeCount: likes.length,
    commentCount: comments.length,
    shareCount: shares.length,
    saveCount: saves.length,
  };
}

}
