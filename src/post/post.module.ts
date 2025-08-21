import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PostsController } from './post.controller';
import { PostService } from './post.service';
import { Post, PostSchema } from './schemas/post.schema';
import { Like, LikeSchema } from './schemas/like.schema';
import { Comment, CommentSchema } from './schemas/comment.schema';
import { Share, ShareSchema } from './schemas/share.schema';
import { Save, SaveSchema } from './schemas/save.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Post.name, schema: PostSchema },
      { name: Like.name, schema: LikeSchema },
      { name: Comment.name, schema: CommentSchema },
      { name: Share.name, schema: ShareSchema },
      { name: Save.name, schema: SaveSchema },
    ]),
  ],
  controllers: [PostsController],
  providers: [PostService],
})
export class PostsModule {}
