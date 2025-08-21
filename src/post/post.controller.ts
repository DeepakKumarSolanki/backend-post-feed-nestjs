import { Controller, Post, Get, Delete, Param, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBody, ApiResponse } from '@nestjs/swagger';
import { PostService } from './post.service';
import { CreatePostDto, LikeDto, CommentDto, ShareDto, SaveDto } from './dto/post.dto';

@ApiTags('Posts')
@Controller('posts')
export class PostsController {
  constructor(private readonly postService: PostService) {}

  // ------------------ CREATE POST ------------------
  @Post()
  @ApiOperation({
    summary: 'Create a new post',
    description: 'User creates a post by providing content, tags, mediaUrls, etc. Returns the created post.',
  })
  @ApiBody({
    schema: {
      example: {
        userId: '66f000000000000000000001',
        content: 'Excited to share insights from today\'s tech conference...',
        tags: ['tech', 'innovation', 'ai'],
        mediaUrls: ['https://cdn.example.com/images/abc.jpg'],
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Post successfully created',
    schema: {
      example: {
        _id: '66faaa000000000000000001',
        userId: '66f000000000000000000001',
        content: 'Excited to share insights from today\'s tech conference...',
        tags: ['tech', 'innovation', 'ai'],
        mediaUrls: ['https://cdn.example.com/images/abc.jpg'],
        likeCount: 0,
        commentCount: 0,
        shareCount: 0,
        saveCount: 0,
        createdAt: '2025-08-20T10:15:00.000Z',
        updatedAt: '2025-08-20T10:15:00.000Z',
      },
    },
  })
  createPost(@Body() dto: CreatePostDto) {
    return this.postService.createPost(dto);
  }

  // ------------------ LIKE ------------------
  @Post(':id/like')
  @ApiOperation({
    summary: 'Like a post',
    description: 'User likes a post. Requires postId in the URL and userId in the body.',
  })
  @ApiBody({ schema: { example: { userId: '66f000000000000000000002' } } })
  @ApiResponse({
    status: 200,
    description: 'Like added successfully',
    schema: {
      example: {
        message: 'Post liked successfully',
        postId: '66faaa000000000000000001',
        userId: '66f000000000000000000002',
        likeCount: 5,
      },
    },
  })
  likePost(@Param('id') postId: string, @Body() dto: LikeDto) {
    return this.postService.likePost({ ...dto, postId });
  }

  @Delete(':id/like')
  @ApiOperation({
    summary: 'Unlike a post',
    description: 'User unlikes a post. Requires postId in the URL and userId in the body.',
  })
  @ApiBody({ schema: { example: { userId: '66f000000000000000000002' } } })
  @ApiResponse({
    status: 200,
    description: 'Like removed successfully',
    schema: {
      example: {
        message: 'Post unliked successfully',
        postId: '66faaa000000000000000001',
        userId: '66f000000000000000000002',
        likeCount: 4,
      },
    },
  })
  unlikePost(@Param('id') postId: string, @Body() dto: LikeDto) {
    return this.postService.unlikePost({ ...dto, postId });
  }

  // ------------------ COMMENT ------------------
  @Post(':id/comment')
  @ApiOperation({
    summary: 'Add a comment or reply',
    description: 'User comments on a post or replies to an existing comment using parentCommentId.',
  })
  @ApiBody({
    schema: {
      example: {
        userId: '66f000000000000000000002',
        text: 'This is a comment',
        parentCommentId: null,
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Comment added successfully',
    schema: {
      example: {
        _id: '66fbbb000000000000000010',
        postId: '66faaa000000000000000001',
        userId: '66f000000000000000000002',
        text: 'This is a comment',
        parentCommentId: null,
        createdAt: '2025-08-20T10:15:00.000Z',
      },
    },
  })
  commentPost(@Param('id') postId: string, @Body() dto: CommentDto) {
    return this.postService.commentPost({ ...dto, postId });
  }

  @Delete(':postId/comment/:commentId')
  @ApiOperation({
    summary: 'Delete a comment',
    description: 'Only the user who created the comment can delete it.',
  })
  @ApiBody({ schema: { example: { userId: '66f000000000000000000002' } } })
  @ApiResponse({
    status: 200,
    description: 'Comment deleted successfully',
    schema: {
      example: {
        message: 'Comment deleted successfully',
        commentId: '66fbbb000000000000000010',
        postId: '66faaa000000000000000001',
        commentCount: 2,
      },
    },
  })
  deleteComment(
    @Param('postId') postId: string,
    @Param('commentId') commentId: string,
    @Body('userId') userId: string,
  ) {
    return this.postService.deleteComment(postId, commentId, userId);
  }

  // ------------------ SHARE ------------------
  @Post(':id/share')
  @ApiOperation({
    summary: 'Share a post',
    description: 'User shares a post. Returns updated share count.',
  })
  @ApiBody({ schema: { example: { userId: '66f000000000000000000002' } } })
  @ApiResponse({
    status: 200,
    description: 'Post shared successfully',
    schema: {
      example: {
        message: 'Post shared successfully',
        postId: '66faaa000000000000000001',
        userId: '66f000000000000000000002',
        shareCount: 3,
      },
    },
  })
  sharePost(@Param('id') postId: string, @Body() dto: ShareDto) {
    return this.postService.sharePost({ ...dto, postId });
  }

  // ------------------ SAVE ------------------
  @Post(':id/save')
  @ApiOperation({
    summary: 'Save a post',
    description: 'User saves (bookmarks) a post.',
  })
  @ApiBody({ schema: { example: { userId: '66f000000000000000000002' } } })
  @ApiResponse({
    status: 200,
    description: 'Post saved successfully',
    schema: {
      example: {
        message: 'Post saved successfully',
        postId: '66faaa000000000000000001',
        userId: '66f000000000000000000002',
        saveCount: 2,
      },
    },
  })
  savePost(@Param('id') postId: string, @Body() dto: SaveDto) {
    return this.postService.savePost({ ...dto, postId });
  }

  @Delete(':id/save')
  @ApiOperation({
    summary: 'Unsave a post',
    description: 'User removes saved (bookmarked) post.',
  })
  @ApiBody({ schema: { example: { userId: '66f000000000000000000002' } } })
  @ApiResponse({
    status: 200,
    description: 'Post unsaved successfully',
    schema: {
      example: {
        message: 'Post unsaved successfully',
        postId: '66faaa000000000000000001',
        userId: '66f000000000000000000002',
        saveCount: 1,
      },
    },
  })
  unsavePost(@Param('id') postId: string, @Body() dto: SaveDto) {
    return this.postService.unsavePost({ ...dto, postId });
  }

  // ------------------ GET POST ------------------
  @Get(':id')
  @ApiOperation({
    summary: 'Get post details',
    description: 'Fetch post by ID with likes, comments (with nested replies), shares, and saves.',
  })
  @ApiResponse({
    status: 200,
    description: 'Post fetched successfully',
    schema: {
      example: {
        _id: '66faaa000000000000000001',
        userId: '66f000000000000000000001',
        content: 'Excited to share insights from today\'s tech conference...',
        tags: ['tech', 'innovation', 'ai'],
        mediaUrls: ['https://cdn.example.com/images/abc.jpg'],
        likeCount: 4,
        commentCount: 2,
        shareCount: 1,
        saveCount: 1,
        comments: [
          {
            _id: '66fbbb000000000000000010',
            userId: '66f000000000000000000002',
            text: 'Nice post!',
            parentCommentId: null,
            replies: [
              {
                _id: '66fccc000000000000000011',
                userId: '66f000000000000000000003',
                text: 'Agree!',
                parentCommentId: '66fbbb000000000000000010',
              },
            ],
          },
        ],
        createdAt: '2025-08-20T10:15:00.000Z',
        updatedAt: '2025-08-20T10:15:00.000Z',
      },
    },
  })
  getPostById(@Param('id') id: string) {
    return this.postService.getPostById(id);
  }
}
