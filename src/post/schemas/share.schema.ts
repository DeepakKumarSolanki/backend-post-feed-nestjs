import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class Share extends Document {
  @Prop({ required: true })
  postId: string;

  @Prop({ required: true })
  shareBy: string; // ✅ who shared

  @Prop({ type: [String], required: true })
  shareTo: string[]; // ✅ can share to multiple users

   @Prop({ default: Date.now })
  createdAt: Date;
}


export const ShareSchema = SchemaFactory.createForClass(Share);
