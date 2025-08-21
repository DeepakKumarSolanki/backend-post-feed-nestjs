export class CreatePostDto {
  userId: string;
  content: string;
  tags?: string[];
  mediaUrls?: string[];
}

export class LikeDto {
  postId: string;
  userId: string;
}

export class CommentDto {
  postId: string;
  userId: string;
  text: string;
  parentCommentId?: string;
}

export class ShareDto {
  postId: string;
  shareBy: string;
  shareTo: string[];
}

export class SaveDto {
  postId: string;
  userId: string;
}
